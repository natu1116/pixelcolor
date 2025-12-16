class ColorCodeExtension {
    constructor(runtime) {
        // Scratchのランタイムシステムへの参照を保持
        this.runtime = runtime;
    }

    getInfo() {
        return {
            id: 'pixelcolor',
            name: 'ピクセルカラー取得',
            blocks: [
                {
                    opcode: 'getPixelColor',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '[SPRITE]のX:[X] Y:[Y] のカラーコード',
                    arguments: {
                        SPRITE: {
                            type: Scratch.ArgumentType.STRING,
                            defaultValue: 'myself'
                        },
                        X: {
                            type: Scratch.ArgumentType.NUMBER,
                            defaultValue: 0
                        },
                        Y: {
                            type: Scratch.ArgumentType.NUMBER,
                            defaultValue: 0
                        }
                    }
                }
            ],
            menus: {
                // ... 
            }
        };
    }

    getPixelColor(args) {
        // 1. ターゲットスプライトの特定
        let target;
        if (args.SPRITE.toLowerCase() === 'myself') {
            target = this.runtime.getExecutingTarget();
        } else {
            target = this.runtime.getSpriteTargetByName(args.SPRITE);
        }

        if (!target) {
            return "#000000 (Target Not Found)";
        }

        // 2. ステージ座標の計算とCanvas座標への変換
        // target.x, target.y は Scratchのステージ座標 (-240〜240 / -180〜180)
        const targetX = target.x;
        const targetY = target.y;

        const finalScratchX = targetX + args.X;
        const finalScratchY = targetY + args.Y;

        // Scratch座標からCanvasピクセル座標への変換（ステージ幅480、高さ360を前提）
        const canvasX = Math.round(finalScratchX + 240); // -240 -> 0, 240 -> 480
        const canvasY = Math.round(180 - finalScratchY); // 180 -> 0, -180 -> 360
        
        // 3. Canvas要素の取得とピクセルデータ読み取り
        // TurboWarpのDOM構造に依存
        const canvas = document.querySelector('.scratch-stage canvas');

        if (!canvas) {
            return "#000000 (Canvas Missing)";
        }
        
        const ctx = canvas.getContext('2d');
        
        // 範囲チェック
        if (canvasX < 0 || canvasX >= canvas.width || canvasY < 0 || canvasY >= canvas.height) {
             return "#000000 (Out of Bounds)";
        }

        const pixelData = ctx.getImageData(canvasX, canvasY, 1, 1).data;
        
        const r = pixelData[0];
        const g = pixelData[1];
        const b = pixelData[2];
        
        // 4. HEX変換
        return this._rgbToHex(r, g, b);
    }

    // 補助関数：RGBをHEXに変換
    _rgbToHex(r, g, b) {
        return "#" + [r, g, b].map(x => {
            const hex = x.toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        }).join('');
    }
}

// 致命的な修正：TurboWarpに拡張機能を登録するための必須コード
Scratch.extensions.register(new ColorCodeExtension());