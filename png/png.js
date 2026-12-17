document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // DOM要素の取得
    // ----------------------------------------------------
    const canvas = document.getElementById('main-canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    const imageLoader = document.getElementById('image-loader');
    const downloadBtn = document.getElementById('download-btn');
    const brushSizeInput = document.getElementById('brush-size');
    const toolEraserBtn = document.getElementById('tool-eraser');
    const toolRestoreBtn = document.getElementById('tool-restore');
    const toolLassoBtn = document.getElementById('tool-lasso');
    const toolRectBtn = document.getElementById('tool-rect');
    const toolCircleBtn = document.getElementById('tool-circle');
    const toolInvertBtn = document.getElementById('tool-invert');
    const brushIndicator = document.getElementById('brush-indicator');
    const sideMenuPanel = document.getElementById('side-menu-panel');
    const menuToggleBtn = document.getElementById('menu-toggle-btn');
    const colorPicker = document.getElementById('color-picker');
    const toolColorEraserBtn = document.getElementById('tool-color-eraser');
    const colorEraserToleranceInput = document.getElementById('color-eraser-tolerance');
    const toleranceValueSpan = document.getElementById('tolerance-value');
    const toolSamplerBtn = document.getElementById('tool-sampler');
    const colorSamplerIndicator = document.getElementById('color-sampler-indicator');
    const samplerOutputColor = document.getElementById('sampler-output-color');
    const undoBtn = document.getElementById('undo-btn');
    const redoBtn = document.getElementById('redo-btn');
    const reloadBtn = document.getElementById('reload-btn');
    const toolAutoRemoveBtn = document.getElementById('tool-auto-remove');
    const autoRemoveThresholdInput = document.getElementById('auto-remove-threshold');
    const thresholdValueSpan = document.getElementById('threshold-value');
    const sideMenuDrawer = document.querySelector('.side-menu-drawer');
    const toolScaleBtn = document.getElementById('tool-scale');
    const canvasArea = document.getElementById('canvas-area');
    const transformWrapper = document.getElementById('canvas-transform-wrapper');
    // 変数定義エラー防止のため冒頭で取得
    const targetMenu = sideMenuDrawer || sideMenuPanel;

    // 【修正点1】描画に必要な最小限の要素のみを必須判定とし、部分的なDOM不足でアプリ全体が停止するのを防止
    if (!canvas || !ctx || !imageLoader) {
        console.error("Critical DOM elements (canvas or imageLoader) are missing. Check your HTML structure.");
        return;
    }

    // ----------------------------------------------------
    // 初期変数設定
    // ----------------------------------------------------
    let isDrawing = false;
    let currentTool = 'eraser';
    let brushSize = brushSizeInput ? parseInt(brushSizeInput.value) : 20;
    let targetColor = [255, 255, 255];
    let colorTolerance = colorEraserToleranceInput ? parseInt(colorEraserToleranceInput.value) : 30;
    let tempSampleColor = [255, 255, 255];
    let samplerActive = false;
    const MAX_HISTORY = 20;
    let history = [];
    let historyIndex = -1;
    let lastX = null;
    let lastY = null;
    let originalImageData = null;
    let segmentationThreshold = autoRemoveThresholdInput ? parseFloat(autoRemoveThresholdInput.value) : 0.7;
    let bodyPixNet = null; 

    let lassoPoints = [];
    let shapeStartPoint = null;
    let shapeEndPoint = null;

    let isScaleMode = false;
    let zoomScale = 1.0;
    let panX = 0;
    let panY = 0;
    let isPanning = false;
    let panStartX = 0;
    let panStartY = 0;
    let initialPinchDistance = null;
    let initialPinchScale = 1.0;
    
    const TOUCH_OFFSET_Y_DISPLAY = -80;
    const DRAW_OFFSET_X = 0; 
    const DRAW_OFFSET_Y = 0; 

    // ----------------------------------------------------
    // イベントリスナーの初期登録関数（ライフサイクルを通じて1回のみ実行）
    // ----------------------------------------------------
    const initCanvasEventListeners = () => {
        canvas.addEventListener('mousedown', handleDrawStart);
        canvas.addEventListener('mousemove', handleDrawMove);
        canvas.addEventListener('mouseup', stopDrawing);
        canvas.addEventListener('mouseleave', hideBrushIndicator);
        canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
        canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
        canvas.addEventListener('touchend', stopDrawing);
    };

    // ----------------------------------------------------
    // ユーティリティ関数
    // ----------------------------------------------------
    const updateUndoRedoButtons = () => {
        if (undoBtn) undoBtn.disabled = historyIndex <= 0;
        if (redoBtn) redoBtn.disabled = historyIndex >= history.length - 1;
    };
    
    const applyState = (imageData) => {
        ctx.putImageData(imageData, 0, 0);
        updateUndoRedoButtons();
    };
    
    const saveState = () => {
        if (historyIndex < history.length - 1) {
            history = history.slice(0, historyIndex + 1);
        }
        const currentImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        if (history.length >= MAX_HISTORY) {
            history.shift();
        }
        history.push(currentImageData);
        historyIndex = history.length - 1;
        updateUndoRedoButtons();
    };
    
    const undo = () => {
        if (historyIndex > 0) {
            historyIndex--;
            applyState(history[historyIndex]);
        }
    };
    
    const redo = () => {
        if (historyIndex < history.length - 1) {
            historyIndex++;
            applyState(history[historyIndex]);
        }
    };
    
    const closeMenu = () => {
        if (targetMenu && !targetMenu.classList.contains('hidden')) {
            targetMenu.classList.add('hidden');
            if (menuToggleBtn) menuToggleBtn.textContent = 'メニュー ☰';
        }
    };
    
    const setActiveTool = (tool) => {
        if (tool !== 'scale' && isScaleMode) {
            toggleScaleMode(false);
        }
        currentTool = tool;
        document.querySelectorAll('#side-menu-panel button').forEach(btn => btn.classList.remove('active'));
        
        hideBrushIndicator(); 
        if (colorSamplerIndicator) colorSamplerIndicator.classList.add('hidden');

        if (tool === 'eraser' && toolEraserBtn) toolEraserBtn.classList.add('active');
        else if (tool === 'restore' && toolRestoreBtn) toolRestoreBtn.classList.add('active');
        else if (tool === 'lasso' && toolLassoBtn) toolLassoBtn.classList.add('active');
        else if (tool === 'rect' && toolRectBtn) toolRectBtn.classList.add('active');
        else if (tool === 'circle' && toolCircleBtn) toolCircleBtn.classList.add('active');
        else if (tool === 'sampler' && toolSamplerBtn) toolSamplerBtn.classList.add('active');
    };

    if (colorPicker) {
        colorPicker.addEventListener('input', (e) => {
            const hex = e.target.value;
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            targetColor = [r, g, b];
        });
    }

const applyTransform = () => {
        if (transformWrapper) {
            transformWrapper.style.transform = `translate(${panX}px, ${panY}px) scale(${zoomScale})`;
        }
    };

    const toggleScaleMode = (forceState) => {
        isScaleMode = (typeof forceState === 'boolean') ? forceState : !isScaleMode;
        if (toolScaleBtn) {
            toolScaleBtn.classList.toggle('active', isScaleMode);
        }
        if (canvasArea) {
            canvasArea.classList.toggle('scale-mode', isScaleMode);
        }
        if (isScaleMode) {
            deactivateSamplerMode();
            isDrawing = false;
            hideBrushIndicator();
            closeMenu();
        }
    };

    if (toolScaleBtn) {
        toolScaleBtn.addEventListener('click', () => {
            if (!originalImageData) {
                alert("先に画像を読み込んでください。");
                return;
            }
            toggleScaleMode();
        });
    }

    // マウスでの拡大縮小・移動
    if (canvasArea) {
        canvasArea.addEventListener('wheel', (e) => {
            if (!isScaleMode) return;
            e.preventDefault();
            const delta = e.deltaY < 0 ? 1.1 : 0.9;
            zoomScale = Math.min(Math.max(0.2, zoomScale * delta), 10);
            applyTransform();
        }, { passive: false });

        canvasArea.addEventListener('mousedown', (e) => {
            if (!isScaleMode) return;
            isPanning = true;
            panStartX = e.clientX - panX;
            panStartY = e.clientY - panY;
        });

        window.addEventListener('mousemove', (e) => {
            if (!isScaleMode || !isPanning) return;
            panX = e.clientX - panStartX;
            panY = e.clientY - panStartY;
            applyTransform();
        });

        window.addEventListener('mouseup', () => {
            isPanning = false;
        });

        // スマホでのピンチ拡大縮小・ドラッグ移動
        canvasArea.addEventListener('touchstart', (e) => {
            if (!isScaleMode) return;
            if (e.touches.length === 2) {
                e.preventDefault();
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                initialPinchDistance = Math.hypot(dx, dy);
                initialPinchScale = zoomScale;
            } else if (e.touches.length === 1) {
                isPanning = true;
                panStartX = e.touches[0].clientX - panX;
                panStartY = e.touches[0].clientY - panY;
            }
        }, { passive: false });

        canvasArea.addEventListener('touchmove', (e) => {
            if (!isScaleMode) return;
            if (e.touches.length === 2 && initialPinchDistance) {
                e.preventDefault();
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                const currentDistance = Math.hypot(dx, dy);
                zoomScale = Math.min(Math.max(0.2, initialPinchScale * (currentDistance / initialPinchDistance)), 10);
                applyTransform();
            } else if (e.touches.length === 1 && isPanning) {
                e.preventDefault();
                panX = e.touches[0].clientX - panStartX;
                panY = e.touches[0].clientY - panStartY;
                applyTransform();
            }
        }, { passive: false });

        canvasArea.addEventListener('touchend', () => {
            isPanning = false;
            initialPinchDistance = null;
        });
    }
    
    // ----------------------------------------------------
    // 画像の読み込みと自動調整
    // ----------------------------------------------------
    imageLoader.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                // 解像度を一切下げず、元画像のサイズをそのままキャンバス内部サイズに設定
                const targetWidth = img.width;
                const targetHeight = img.height;

                zoomScale = 1.0;
                panX = 0;
                panY = 0;
                applyTransform();

                canvas.width = targetWidth;
                canvas.height = targetHeight;

                // 固定された描画エリア（canvasArea）内に全体が収まる表示サイズを計算
                const areaWidth = canvasArea ? canvasArea.clientWidth : (canvas.parentElement ? canvas.parentElement.clientWidth : targetWidth);
                const areaHeight = canvasArea ? canvasArea.clientHeight : (canvas.parentElement ? canvas.parentElement.clientHeight : targetHeight);

                // アスペクト比を保ったまま、エリア内に全体が収まる倍率（余白を少し持たせず最大まで広げる）
                const fitScale = Math.min(areaWidth / targetWidth, areaHeight / targetHeight);

                // 表示上のサイズ（CSS）だけを調整し、内部解像度（画質）は維持する
                canvas.style.width = `${targetWidth * fitScale}px`;
                canvas.style.height = `${targetHeight * fitScale}px`;

                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

                const tempImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                originalImageData = new ImageData(
                    new Uint8ClampedArray(tempImageData.data),
                    tempImageData.width,
                    tempImageData.height
                );
                
                if (downloadBtn) downloadBtn.disabled = false;
                history = [];
                historyIndex = -1;
                saveState();
                setActiveTool('eraser');
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });

    if(toolEraserBtn) toolEraserBtn.addEventListener('click', () => { deactivateSamplerMode(); setActiveTool('eraser'); closeMenu(); });
    if(toolRestoreBtn) toolRestoreBtn.addEventListener('click', () => { if (originalImageData) { deactivateSamplerMode(); setActiveTool('restore'); closeMenu(); } else { alert("先に画像を読み込んでください。"); } });
    if(toolLassoBtn) toolLassoBtn.addEventListener('click', () => { if (originalImageData) { deactivateSamplerMode(); setActiveTool('lasso'); closeMenu(); } else { alert("先に画像を読み込んでください。"); } });
    if(toolRectBtn) toolRectBtn.addEventListener('click', () => { if (originalImageData) { deactivateSamplerMode(); setActiveTool('rect'); closeMenu(); } else { alert("先に画像を読み込んでください。"); } });
    if(toolCircleBtn) toolCircleBtn.addEventListener('click', () => { if (originalImageData) { deactivateSamplerMode(); setActiveTool('circle'); closeMenu(); } else { alert("先に画像を読み込んでください。"); } });

    if(toolInvertBtn) toolInvertBtn.addEventListener('click', () => {
        if (originalImageData) {
            deactivateSamplerMode();
            toolInvertBtn.classList.add('active');
            applyColorInversion();
            setActiveTool('eraser'); 
            closeMenu();
            setTimeout(() => { toolInvertBtn.classList.remove('active'); }, 100);
        } else {
            alert("先に画像を読み込んでください。");
        }
    });
    
    // ----------------------------------------------------
    // 描画座標と表示座標の取得・変換 
    // ----------------------------------------------------
    const getMousePos = (event) => {
        const rect = canvas.getBoundingClientRect(); 
        
        const isTouchEvent = event.touches && event.touches.length > 0;
        const clientX = isTouchEvent ? event.touches[0].clientX : event.clientX;
        const clientY = isTouchEvent ? event.touches[0].clientY : event.clientY;
        
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const rawDisplayX = (clientX - rect.left) / zoomScale;
        const rawDisplayY = (clientY - rect.top) / zoomScale;

        let drawYOffset = 0;
        if (isTouchEvent) {
            drawYOffset = TOUCH_OFFSET_Y_DISPLAY * scaleY;
        }

        const x = (clientX - rect.left) * scaleX + DRAW_OFFSET_X; 
        const y = (clientY - rect.top) * scaleY + DRAW_OFFSET_Y + drawYOffset;

        let brushDisplayY = rawDisplayY;
        if (isTouchEvent) {
            // ズーム倍率で割ることで、画面上のオフセットを実際の描画位置（-80px）と一致させる
            brushDisplayY += TOUCH_OFFSET_Y_DISPLAY / zoomScale; 
        }

        return {
            x: x, 
            y: y, 
            rawDisplayX: rawDisplayX, 
            rawDisplayY: rawDisplayY, 
            brushDisplayX: rawDisplayX, 
            brushDisplayY: brushDisplayY 
        };
    };

    const updateBrushIndicatorForDisplay = (pos) => {
        const rect = canvas.getBoundingClientRect();
        // キャンバスの表示幅と内部解像度の比率から、画面上で実際に消える直径を計算
        const displaySize = (brushSize * rect.width) / canvas.width / zoomScale;
        if (brushIndicator) {
            brushIndicator.style.width = `${displaySize}px`;
            brushIndicator.style.height = `${displaySize}px`;
            brushIndicator.style.left = `${pos.brushDisplayX}px`;
            brushIndicator.style.top = `${pos.brushDisplayY}px`;
            brushIndicator.style.opacity = 1;
        }
    };

    const hideBrushIndicator = () => {
        if(brushIndicator) brushIndicator.style.opacity = 0;
    };

    // ----------------------------------------------------
    // カスタムスポイトツールのロジック
    // ----------------------------------------------------
    const getColorAtPos = (x, y) => {
        if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) {
            return [255, 255, 255];
        }
        const imageData = ctx.getImageData(x, y, 1, 1);
        const data = imageData.data;
        return [data[0], data[1], data[2]];
    };

    const updateSamplerIndicator = (x, y, color) => {
        if (!colorSamplerIndicator) return;
        colorSamplerIndicator.style.left = `${x}px`;
        colorSamplerIndicator.style.top = `${y}px`;
        
        const hexColor = `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
        if (samplerOutputColor) {
            samplerOutputColor.style.backgroundColor = hexColor;
        }
    };

    const activateSamplerMode = () => {
        if (!originalImageData) {
            alert("先に画像を読み込んでください。");
            return;
        }
        setActiveTool('sampler');
        samplerActive = true;
        if (colorSamplerIndicator) colorSamplerIndicator.classList.remove('hidden'); 
        
        canvas.addEventListener('mousedown', handleSamplerStart);
        window.addEventListener('mousemove', handleSamplerMove);
        window.addEventListener('mouseup', handleSamplerEnd);
        canvas.addEventListener('touchstart', handleSamplerStart, { passive: false });
        window.addEventListener('touchmove', handleSamplerMove, { passive: false });
        window.addEventListener('touchend', handleSamplerEnd);
    };

    // 【修正点3】 deactivationsamplerMode からの initCanvasEventListeners() 重複呼び出しを削除
    const deactivateSamplerMode = () => {
        if (samplerActive) {
            samplerActive = false;
            if (colorSamplerIndicator) colorSamplerIndicator.classList.add('hidden');
            
            canvas.removeEventListener('mousedown', handleSamplerStart);
            window.removeEventListener('mousemove', handleSamplerMove);
            window.removeEventListener('mouseup', handleSamplerEnd);
            canvas.removeEventListener('touchstart', handleSamplerStart);
            window.removeEventListener('touchmove', handleSamplerMove);
            window.removeEventListener('touchend', handleSamplerEnd);
        }
    };
    
    const handleSamplerStart = (e) => {
        e.preventDefault();
        const pos = getMousePos(e);
        const color = getColorAtPos(Math.round(pos.x), Math.round(pos.y));
        tempSampleColor = color;
        updateSamplerIndicator(pos.brushDisplayX, pos.brushDisplayY, color);
    };

    const handleSamplerMove = (e) => {
        if (!samplerActive) return;
        e.preventDefault();
        const pos = getMousePos(e);
        const color = getColorAtPos(Math.round(pos.x), Math.round(pos.y));
        tempSampleColor = color;
        updateSamplerIndicator(pos.brushDisplayX, pos.brushDisplayY, color);
    };

    const handleSamplerEnd = () => {
        if (!samplerActive) return;
        targetColor = tempSampleColor;
        const toHex = (c) => c.toString(16).padStart(2, '0');
        const hex = `#${toHex(targetColor[0])}${toHex(targetColor[1])}${toHex(targetColor[2])}`;
        if (colorPicker) colorPicker.value = hex;
        deactivateSamplerMode();
        setActiveTool('eraser');
        closeMenu();
    };

    if (toolSamplerBtn) {
        toolSamplerBtn.addEventListener('click', () => {
            activateSamplerMode();
            closeMenu();
        });
    }

    if(colorEraserToleranceInput) colorEraserToleranceInput.addEventListener('input', (e) => {
        colorTolerance = parseInt(e.target.value);
        if (toleranceValueSpan) toleranceValueSpan.textContent = e.target.value;
    });
    
    if(toolColorEraserBtn) toolColorEraserBtn.addEventListener('click', () => {
        if (originalImageData) {
            deactivateSamplerMode();
            toolColorEraserBtn.classList.add('active');
            applyColorEraser();
            setActiveTool('eraser');
            closeMenu();
            setTimeout(() => { toolColorEraserBtn.classList.remove('active'); }, 100);
        } else {
            alert("先に画像を読み込んでください。");
        }
    });

    if(brushSizeInput) brushSizeInput.addEventListener('input', (e) => {
        brushSize = parseInt(e.target.value);
        if (brushIndicator && brushIndicator.style.opacity > 0) {
            const currentDisplayX = parseFloat(brushIndicator.style.left);
            const currentDisplayY = parseFloat(brushIndicator.style.top);
            updateBrushIndicatorForDisplay({
                brushDisplayX: currentDisplayX,
                brushDisplayY: currentDisplayY
            });
        }
    });

    // ----------------------------------------------------
    // コアロジック関数
    // ----------------------------------------------------
    const applyEraser = (x, y) => {
        const halfSize = brushSize / 2;
        const startX = Math.max(0, Math.floor(x - halfSize));
        const startY = Math.max(0, Math.floor(y - halfSize));
        const width = Math.min(canvas.width - startX, Math.ceil(brushSize));
        const height = Math.min(canvas.height - startY, Math.ceil(brushSize));

        if (width <= 0 || height <= 0) return;

        const imageData = ctx.getImageData(startX, startY, width, height);
        const data = imageData.data;
        
        for (let j = 0; j < height; j++) {
            for (let i = 0; i < width; i++) {
                const globalX = startX + i;
                const globalY = startY + j;
                const dx = globalX - x;
                const dy = globalY - y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance <= halfSize) {
                    const alphaIndex = (j * width + i) * 4 + 3;
                    data[alphaIndex] = 0; 
                }
            }
        }
        ctx.putImageData(imageData, startX, startY);
    };

    const applyShapeCrop = () => {
        if (!shapeStartPoint || !shapeEndPoint) return;

        ctx.putImageData(history[historyIndex], 0, 0);

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        const tempCtx = tempCanvas.getContext('2d');

        const x = shapeStartPoint.x;
        const y = shapeStartPoint.y;
        const w = shapeEndPoint.x - x;
        const h = shapeEndPoint.y - y;

        tempCtx.fillStyle = 'black';
        tempCtx.beginPath();

        if (currentTool === 'rect') {
            tempCtx.rect(x, y, w, h);
        } else if (currentTool === 'circle') {
            const centerX = x + w / 2;
            const centerY = y + h / 2;
            const radiusX = Math.abs(w / 2);
            const radiusY = Math.abs(h / 2);
            const radius = Math.max(radiusX, radiusY); 
            
            tempCtx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        }
        tempCtx.fill();

        const mainImgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const maskImgData = tempCtx.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = mainImgData.data;
        const maskPixels = maskImgData.data;

        for (let i = 0; i < pixels.length; i += 4) {
            if (maskPixels[i + 3] === 0) {
                pixels[i + 3] = 0;
            }
        }
        ctx.putImageData(mainImgData, 0, 0);
    };

    const drawShapePreview = () => {
        if (!shapeStartPoint || !shapeEndPoint) return;
        ctx.putImageData(history[historyIndex], 0, 0);

        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();

        const x = shapeStartPoint.x;
        const y = shapeStartPoint.y;
        const w = shapeEndPoint.x - x;
        const h = shapeEndPoint.y - y;

        if (currentTool === 'rect') {
            ctx.strokeRect(x, y, w, h);
        } else if (currentTool === 'circle') {
            const centerX = x + w / 2;
            const centerY = y + h / 2;
            const radiusX = Math.abs(w / 2);
            const radiusY = Math.abs(h / 2);
            const radius = Math.max(radiusX, radiusY);

            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.setLineDash([]);
    };
        
    const applyColorEraser = () => {
        if (!originalImageData) return;
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        const width = imageData.width;
        const height = imageData.height;
        const [tr, tg, tb] = targetColor;

        // 距離の計算（最大距離 = sqrt(3) * colorTolerance）
        const threshold = colorTolerance * Math.sqrt(3);
        // 境界のギザギザを滑らかにするぼかし幅（フェザリング幅）
        const smoothRange = Math.max(12, threshold * 0.25);

        for (let i = 0; i < width * height; i++) {
            const index = i * 4;
            const currentAlpha = data[index + 3];
            if (currentAlpha === 0) continue;

            const r = data[index + 0];
            const g = data[index + 1];
            const b = data[index + 2];
            const diffR = r - tr;
            const diffG = g - tg;
            const diffB = b - tb;
            const distance = Math.sqrt(diffR * diffR + diffG * diffG + diffB * diffB);

            if (distance <= threshold) {
                // 許容度以内は完全に透過
                data[index + 3] = 0;
            } else if (distance < threshold + smoothRange) {
                // 境界付近は距離に応じて滑らかに半透明化（アンチエイリアス補正）
                const alphaFactor = (distance - threshold) / smoothRange;
                data[index + 3] = Math.min(currentAlpha, Math.round(currentAlpha * alphaFactor));
            }
        }
        ctx.putImageData(imageData, 0, 0);
        saveState();
    };

    const applyRestore = (x, y) => {
        if (!originalImageData) return;
        const halfSize = brushSize / 2;
        const startX = Math.max(0, Math.floor(x - halfSize));
        const startY = Math.max(0, Math.floor(y - halfSize));
        const width = Math.min(canvas.width - startX, Math.ceil(brushSize));
        const height = Math.min(canvas.height - startY, Math.ceil(brushSize));

        if (width <= 0 || height <= 0) return;

        const currentImageData = ctx.getImageData(startX, startY, width, height);
        const currentData = currentImageData.data;
        const originalData = originalImageData.data;

        for (let j = 0; j < height; j++) {
            for (let i = 0; i < width; i++) {
                const globalX = startX + i;
                const globalY = startY + j;
                const dx = globalX - x;
                const dy = globalY - y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance <= halfSize) {
                    const localIndex = (j * width + i) * 4;
                    const globalIndex = (globalY * canvas.width + globalX) * 4;

                    currentData[localIndex + 0] = originalData[globalIndex + 0];
                    currentData[localIndex + 1] = originalData[globalIndex + 1];
                    currentData[localIndex + 2] = originalData[globalIndex + 2];
                    currentData[localIndex + 3] = originalData[globalIndex + 3];
                }
            }
        }
        ctx.putImageData(currentImageData, startX, startY);
    };

    const applyLassoCrop = () => {
        if (lassoPoints.length < 3) return;

        ctx.putImageData(history[historyIndex], 0, 0);

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        const tempCtx = tempCanvas.getContext('2d');

        tempCtx.fillStyle = 'black';
        tempCtx.beginPath();
        tempCtx.moveTo(lassoPoints[0].x, lassoPoints[0].y);
        for (let i = 1; i < lassoPoints.length; i++) {
            tempCtx.lineTo(lassoPoints[i].x, lassoPoints[i].y);
        }
        tempCtx.closePath();
        tempCtx.fill();

        const mainImgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const maskImgData = tempCtx.getImageData(0, 0, canvas.width, canvas.height);
        
        const pixels = mainImgData.data;
        const maskPixels = maskImgData.data;

        for (let i = 0; i < pixels.length; i += 4) {
            if (maskPixels[i + 3] === 0) {
                pixels[i + 3] = 0;
            }
        }
        ctx.putImageData(mainImgData, 0, 0);
    };

    const drawLassoPreview = () => {
        if (lassoPoints.length < 2) return;
        ctx.putImageData(history[historyIndex], 0, 0);

        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]); 
        ctx.beginPath();
        ctx.moveTo(lassoPoints[0].x, lassoPoints[0].y);
        for (let i = 1; i < lassoPoints.length; i++) {
            ctx.lineTo(lassoPoints[i].x, lassoPoints[i].y);
        }
        ctx.stroke();
        ctx.setLineDash([]); 
    };

    const applyColorInversion = () => {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] > 0) {
                data[i]     = 255 - data[i];     // Red
                data[i + 1] = 255 - data[i + 1]; // Green
                data[i + 2] = 255 - data[i + 2]; // Blue
            }
        }
        ctx.putImageData(imageData, 0, 0);
        saveState();
    };

    const continuousDraw = (x, y) => {
        if (lastX !== null && lastY !== null) {
            const dist = Math.sqrt((x - lastX) ** 2 + (y - lastY) ** 2);
            if (dist > brushSize / 4) {
                const steps = Math.ceil(dist / (brushSize / 4));
                for (let i = 0; i < steps; i++) {
                    const px = lastX + (x - lastX) * i / steps;
                    const py = lastY + (y - lastY) * i / steps;
                    
                    if (currentTool === 'eraser') {
                        applyEraser(px, py);
                    } else if (currentTool === 'restore') {
                        applyRestore(px, py);
                    }
                }
            }
        }

        if (currentTool === 'eraser') {
            applyEraser(x, y);
        } else if (currentTool === 'restore') {
            applyRestore(x, y);
        }
        
        lastX = x;
        lastY = y;
    };
    
    // ----------------------------------------------------
    // AI/機械学習ロジック（人物認識精度を強化）
    // ----------------------------------------------------
    const loadBodyPix = async () => {
        try {
            if (typeof bodyPix !== 'undefined') {
                try {
                    bodyPixNet = await bodyPix.load({
                        architecture: 'ResNet50',
                        outputStride: 16,
                        quantBytes: 4
                    });
                    console.log("BodyPix ResNet50 model loaded successfully.");
                } catch (e) {
                    console.warn("ResNet50 load failed, falling back to MobileNetV1", e);
                    bodyPixNet = await bodyPix.load({
                        architecture: 'MobileNetV1', 
                        outputStride: 16, 
                        multiplier: 1.0, 
                        quantBytes: 4 
                    });
                    console.log("BodyPix MobileNetV1 model loaded successfully.");
                }
            }
        } catch (error) {
            console.error("BodyPix model failed to load:", error);
        }
    };
    
    const applyAutoBackgroundRemoval = async () => {
        if (!originalImageData) {
            alert("先に画像を読み込んでください。");
            return;
        }
        if (!bodyPixNet) {
            alert("AIモデルがまだ読み込み中です。しばらくお待ちください。");
            return;
        }

        saveState(); 

        try {
            const MAX_PROCESS_SIZE = 1000;
            let processWidth = canvas.width;
            let processHeight = canvas.height;

            if (processWidth > MAX_PROCESS_SIZE || processHeight > MAX_PROCESS_SIZE) {
                if (processWidth > processHeight) {
                    processHeight = Math.round((MAX_PROCESS_SIZE / processWidth) * processHeight);
                    processWidth = MAX_PROCESS_SIZE;
                } else {
                    processWidth = Math.round((MAX_PROCESS_SIZE / processHeight) * processWidth);
                    processHeight = MAX_PROCESS_SIZE;
                }
            }

            const procCanvas = document.createElement('canvas');
            procCanvas.width = processWidth;
            procCanvas.height = processHeight;
            const procCtx = procCanvas.getContext('2d');
            procCtx.drawImage(canvas, 0, 0, processWidth, processHeight);

            const segmentation = await bodyPixNet.segmentPerson(procCanvas, {
                flipHorizontal: false, 
                internalResolution: 'full', 
                segmentationThreshold: segmentationThreshold 
            });

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            const segmentationData = segmentation.data; 

            const scaleX = processWidth / canvas.width;
            const scaleY = processHeight / canvas.height;

            for (let y = 0; y < canvas.height; y++) {
                for (let x = 0; x < canvas.width; x++) {
                    const procX = Math.floor(x * scaleX);
                    const procY = Math.floor(y * scaleY);
                    const procIndex = procY * processWidth + procX;

                    if (segmentationData[procIndex] === 0) { 
                        const alphaIndex = (y * canvas.width + x) * 4 + 3; 
                        data[alphaIndex] = 0; 
                    }
                }
            }

            ctx.putImageData(imageData, 0, 0);
            updateUndoRedoButtons();
            saveState();

        } catch (error) {
            console.error("Automatic background removal failed:", error);
            alert("自動背景削除中にエラーが発生しました。");
        }
    };
    
    // ----------------------------------------------------
    // 描画イベント制御
    // ----------------------------------------------------
    const stopDrawing = () => {
        if (isDrawing) {
            isDrawing = false;
            
            if (currentTool === 'lasso') {
                applyLassoCrop();
                lassoPoints = [];
            } else if (currentTool === 'rect' || currentTool === 'circle') {
                applyShapeCrop();
                shapeStartPoint = null;
                shapeEndPoint = null;
            }

            lastX = null;
            lastY = null;
            saveState(); 
        }
        hideBrushIndicator(); 
    };
    
    const drawTools = ['eraser', 'restore', 'lasso', 'rect', 'circle'];
    
    const handleDrawStart = (e) => {
        // 【修正点3関連】スポイトモード動作中は通常描画を開始させない
        if (samplerActive || isScaleMode) return;

        if (targetMenu && !targetMenu.classList.contains('hidden')) {
            closeMenu();
            return;
        }

        if (downloadBtn && !downloadBtn.disabled) {
            if (drawTools.includes(currentTool)) {
                isDrawing = true;
                const pos = getMousePos(e);
                
                if (currentTool === 'lasso') {
                    lassoPoints = [{ x: pos.x, y: pos.y }];
                } else if (currentTool === 'rect' || currentTool === 'circle') {
                    shapeStartPoint = { x: pos.x, y: pos.y };
                    shapeEndPoint = { x: pos.x, y: pos.y };
                } else {
                    continuousDraw(pos.x, pos.y);
                    updateBrushIndicatorForDisplay(pos);
                }
            }
        }
    };
    
    const handleDrawMove = (e) => {
        if (samplerActive || isScaleMode) return;

        if (drawTools.includes(currentTool) || currentTool === 'sampler') {
            const pos = getMousePos(e);
            
            if (currentTool === 'eraser' || currentTool === 'restore') {
                updateBrushIndicatorForDisplay(pos);
            }
            
            if (isDrawing) {
                if (pos.x >= 0 && pos.x <= canvas.width && pos.y >= 0 && pos.y <= canvas.height) {
                    if (currentTool === 'lasso') {
                        lassoPoints.push({ x: pos.x, y: pos.y });
                        drawLassoPreview();
                    } else if (currentTool === 'rect' || currentTool === 'circle') {
                        shapeEndPoint = { x: pos.x, y: pos.y };
                        drawShapePreview();
                    } else {
                        continuousDraw(pos.x, pos.y);
                    }
                } else {
                    lastX = pos.x;
                    lastY = pos.y;
                }
            }
        }
    };
    
    const handleTouchStart = (e) => {
        if (samplerActive || isScaleMode) return;
        e.preventDefault(); 
        handleDrawStart(e); 
    };

    const handleTouchMove = (e) => {
        if (samplerActive || isScaleMode) return;
        e.preventDefault(); 
        handleDrawMove(e); 
    };

    if(autoRemoveThresholdInput) autoRemoveThresholdInput.addEventListener('input', (e) => {
        segmentationThreshold = parseFloat(e.target.value);
        if (thresholdValueSpan) thresholdValueSpan.textContent = e.target.value;
    });

    if (reloadBtn) {
        reloadBtn.addEventListener('click', () => {
            location.reload(); 
        });
    }
    
    if (toolAutoRemoveBtn) {
        toolAutoRemoveBtn.addEventListener('click', () => {
            deactivateSamplerMode();
            applyAutoBackgroundRemoval();
            setActiveTool('eraser');
            closeMenu();
        });
    }

    // メニュー開閉処理
    if (menuToggleBtn && targetMenu) {
        menuToggleBtn.style.display = '';

        menuToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            targetMenu.classList.toggle('hidden');
        });

        const handleOutsideTap = (e) => {
            const isClickInsideMenu = targetMenu.contains(e.target);
            const isClickOnToggle = menuToggleBtn.contains(e.target);
            
            if (!isClickInsideMenu && !isClickOnToggle && !targetMenu.classList.contains('hidden')) {
                closeMenu();
            }
        };

        window.addEventListener('click', handleOutsideTap);
        window.addEventListener('touchstart', (e) => {
            if (!targetMenu.contains(e.target) && !menuToggleBtn.contains(e.target)) {
                handleOutsideTap(e);
            }
        }, { passive: true });
    }

    // ----------------------------------------------------
    // 初期化処理
    // ----------------------------------------------------
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            if (downloadBtn.disabled) return;
            
            const dataURL = canvas.toDataURL('image/png');
            const a = document.createElement('a');
            a.href = dataURL;
            a.download = 'transparent_image.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        });
    }

    if (undoBtn) undoBtn.addEventListener('click', undo);
    if (redoBtn) redoBtn.addEventListener('click', redo);

    window.addEventListener('touchend', stopDrawing); 
    window.addEventListener('touchcancel', stopDrawing); 

    window.addEventListener('keydown', (e) => {
        const isControl = e.ctrlKey || e.metaKey;
        if (isControl) {
            switch (e.key.toLowerCase()) {
                case 'z':
                    e.preventDefault();
                    if (e.shiftKey) redo(); else undo();
                    break;
                case 'y':
                    e.preventDefault();
                    redo();
                    break;
            }
        }
    });

    // ----------------------------------------------------
    // 初期化実行
    // ----------------------------------------------------
    initCanvasEventListeners();
    loadBodyPix();
});
