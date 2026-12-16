import os
import json
import shutil
import tempfile
import subprocess
from pathlib import Path
from urllib.parse import quote
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field
from PIL import Image, ImageOps
import fitz  # PyMuPDF
from google import genai
from google.genai import types

app = FastAPI(title="AI Smart Media Compressor")

# フロントエンド（Android / Chromebook含む）からのアクセスを許可
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# APIキーが設定されている場合のみ Gemini クライアントを初期化
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None


# Gemini に返却させる最適化パラメータの構造定義
class CompressionAdvice(BaseModel):
    quality: int = Field(description="画像・PDF用の推奨品質 (40〜92)。文字が多い場合は高めに設定。")
    crf: int = Field(description="動画用の推奨CRF値 (20〜32)。数値が大きいほど高圧縮。動きが少ない画面録画などは28〜30、映画や激しい動きは22〜25。")
    max_dimension: int = Field(description="推奨される長辺の最大ピクセル数 (1280, 1920, 2560, 3840のいずれか)")
    convert_png_to_jpeg: bool = Field(description="透過が不要な写真系PNGをJPEGに変換して大幅削減すべきか")
    reason: str = Field(description="この設定を選んだ簡潔な理由（日本語20文字以内）")


def get_ai_compression_params(file_path: Path, mime_type: str, user_quality: int, user_max_dim: int) -> CompressionAdvice:
    """Gemini API にサンプル（画像または動画の代表フレーム）を見せて最適パラメータを決定する"""
    sample_path = file_path
    temp_thumb = None
    ext = file_path.suffix.lower()

    try:
        # 動画またはPDFの場合は、代表フレームを1枚画像化してAIに見せる
        if mime_type.startswith("video/") or ext in [".mp4", ".mov", ".avi", ".mkv", ".webm", ".3gp"]:
            temp_thumb = file_path.with_suffix(".thumb.jpg")
            subprocess.run(
                ["ffmpeg", "-y", "-i", str(file_path), "-ss", "00:00:01", "-vframes", "1", "-q:v", "5", str(temp_thumb)],
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
            )
            if temp_thumb.exists():
                sample_path = temp_thumb
        elif mime_type == "application/pdf" or ext == ".pdf":
            temp_thumb = file_path.with_suffix(".pdfthumb.jpg")
            doc = fitz.open(str(file_path))
            if len(doc) > 0:
                pix = doc[0].get_pixmap(dpi=100)
                pix.save(str(temp_thumb))
                sample_path = temp_thumb
            doc.close()

        # Gemini 2.5 Flash で視覚解析
        uploaded = client.files.upload(file=str(sample_path))
        prompt = (
            "あなたはメディア圧縮の専門家です。このコンテンツの視覚的特徴（細かい文字の有無、写真の複雑さ、図表、ノイズなど）を分析し、"
            "『人間の目で見て画質劣化がほとんど分からない限界までファイルサイズを削減する』ための最適パラメータをJSONで返してください。"
            f"ユーザーの基準希望値は 品質:{user_quality}%, 最大解像度:{user_max_dim}px です。"
        )

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[uploaded, prompt],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=CompressionAdvice,
                temperature=0.2,
            ),
        )
        client.files.delete(name=uploaded.name)
        data = json.loads(response.text)
        return CompressionAdvice(**data)

    except Exception as e:
        print(f"AI解析フォールバック: {e}")
        return CompressionAdvice(
            quality=user_quality,
            crf=24,
            max_dimension=user_max_dim if user_max_dim > 0 else 2560,
            convert_png_to_jpeg=False,
            reason="標準アルゴリズム適用"
        )
    finally:
        if temp_thumb and temp_thumb.exists():
            temp_thumb.unlink()


def compress_image_python(input_path: Path, output_path: Path, advice: CompressionAdvice) -> tuple[Path, str]:
    """Pillowによる高精度画像圧縮"""
    with Image.open(input_path) as img:
        img = ImageOps.exif_transpose(img)

        if advice.max_dimension > 0 and max(img.size) > advice.max_dimension:
            img.thumbnail((advice.max_dimension, advice.max_dimension), Image.Resampling.LANCZOS)

        ext = input_path.suffix.lower()
        has_alpha = img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info)

        if ext == ".png" and advice.convert_png_to_jpeg and not has_alpha:
            output_path = output_path.with_suffix(".jpg")
            img = img.convert("RGB")
            img.save(output_path, "JPEG", quality=advice.quality, optimize=True, progressive=True)
            return output_path, "image/jpeg"

        if ext in [".jpg", ".jpeg"]:
            if img.mode != "RGB":
                img = img.convert("RGB")
            img.save(output_path, "JPEG", quality=advice.quality, optimize=True, progressive=True)
            return output_path, "image/jpeg"
        elif ext == ".webp":
            img.save(output_path, "WEBP", quality=advice.quality, method=6)
            return output_path, "image/webp"
        else:
            if not has_alpha:
                img = img.convert("P", palette=Image.Palette.ADAPTIVE, colors=256)
            img.save(output_path, "PNG", optimize=True)
            return output_path, "image/png"


def compress_pdf_python(input_path: Path, output_path: Path, advice: CompressionAdvice):
    """PyMuPDFによるPDF圧縮（ベクター文字は保持しつつ内部画像のみ最適化）"""
    doc = fitz.open(str(input_path))
    doc.rewrite_images(
        dpi_threshold=150,
        dpi_target=120 if advice.quality < 75 else 150,
        quality=advice.quality,
        lossy=True,
        lossless=True,
    )
    doc.save(
        str(output_path),
        garbage=4,
        deflate=True,
        clean=True,
    )
    doc.close()


def compress_video_ffmpeg(input_path: Path, output_path: Path, advice: CompressionAdvice):
    """FFmpeg (H.264 / AAC) による高画質・高圧縮エンコード"""
    output_mp4 = output_path.with_suffix(".mp4")
    scale_filter = []
    if advice.max_dimension > 0:
        scale_filter = [
            "-vf",
            f"scale='if(gt(iw,ih),min({advice.max_dimension},iw),-2)':'if(gt(iw,ih),-2,min({advice.max_dimension},ih))'"
        ]

    cmd = [
        "ffmpeg", "-y", "-i", str(input_path),
        "-c:v", "libx264",
        "-crf", str(advice.crf),
        "-preset", "medium",        # ChromebookやノートPCでも実用的な速度と圧縮率のバランス
        "-pix_fmt", "yuv420p",
        *scale_filter,
        "-c:a", "aac",
        "-b:a", "128k",
        "-movflags", "+faststart",
        str(output_mp4)
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return output_mp4


@app.get("/api/health")
def health_check():
    """接続テスト用エンドポイント"""
    return {"status": "ok", "ai_enabled": client is not None}


@app.post("/api/compress")
async def compress_endpoint(
    file: UploadFile = File(...),
    quality: int = Form(78),
    max_dimension: int = Form(2560),
    use_ai: bool = Form(True)
):
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_dir_path = Path(tmpdir)
        orig_name = file.filename or "upload_file"
        input_path = tmp_dir_path / f"in_{orig_name}"
        output_path = tmp_dir_path / f"out_{orig_name}"

        with open(input_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        mime_type = file.content_type or ""
        ext = input_path.suffix.lower()

        if use_ai and client is not None:
            advice = get_ai_compression_params(input_path, mime_type, quality, max_dimension)
        else:
            advice = CompressionAdvice(
                quality=quality,
                crf=max(18, min(32, int(36 - (quality / 100) * 16))),
                max_dimension=max_dimension,
                convert_png_to_jpeg=False,
                reason="手動設定値を使用"
            )

        try:
            out_mime = mime_type
            if mime_type.startswith("image/") or ext in [".jpg", ".jpeg", ".png", ".webp"]:
                output_path, out_mime = compress_image_python(input_path, output_path, advice)
            elif mime_type == "application/pdf" or ext == ".pdf":
                compress_pdf_python(input_path, output_path, advice)
                out_mime = "application/pdf"
            elif mime_type.startswith("video/") or ext in [".mp4", ".mov", ".avi", ".mkv", ".webm", ".3gp"]:
                output_path = compress_video_ffmpeg(input_path, output_path, advice)
                out_mime = "video/mp4"
            else:
                output_path = input_path

            if not output_path.exists() or output_path.stat().st_size >= input_path.stat().st_size:
                output_path = input_path
                out_mime = mime_type

            final_bytes = output_path.read_bytes()
            new_filename = orig_name if output_path == input_path else Path(orig_name).with_suffix(output_path.suffix).name

            headers = {
                "X-AI-Reason": quote(advice.reason),
                "X-New-Filename": quote(new_filename),
                "Access-Control-Expose-Headers": "X-AI-Reason, X-New-Filename"
            }
            return Response(content=final_bytes, media_type=out_mime, headers=headers)

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))