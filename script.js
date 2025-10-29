class KeyboardTester {
    constructor() {
        this.keysPressed = new Set();
        this.totalPresses = 0;
        this.typingTestActive = false;
        this.typingTimer = null;
        this.typingTimeLeft = 0;
        this.typingStats = {
            correctChars: 0,
            totalChars: 0,
            startTime: 0
        };

        this.initializeEventListeners();
        this.updateKeyboardStats();
    }

    initializeEventListeners() {
        // Bloquear atalhos do navegador
        document.addEventListener('keydown', (e) => {
            this.handleBrowserShortcuts(e);
        });

        // Eventos do teclado para teste
        document.addEventListener('keydown', (e) => {
            this.handleKeyPress(e);
        });

        document.addEventListener('keyup', (e) => {
            this.handleKeyRelease(e);
        });

        // Configuração do timer de digitação
        const typingTimerInput = document.getElementById('typingTimer');
        typingTimerInput.addEventListener('input', (e) => {
            this.handleTypingTimerInput(e);
        });

        // Botão de iniciar teste de digitação
        const startTypingTestBtn = document.getElementById('startTypingTest');
        startTypingTestBtn.addEventListener('click', () => {
            this.startTypingTest();
        });

        // Botão de zerar contador
        const resetCounterBtn = document.getElementById('resetCounter');
        resetCounterBtn.addEventListener('click', () => {
            this.resetCounter();
        });

        // Input de digitação
        const typingInput = document.getElementById('typingInput');
        typingInput.addEventListener('input', (e) => {
            this.handleTypingInput(e);
        });

        // Clique nas teclas (para mobile/touch)
        document.querySelectorAll('.key, .special-key').forEach(key => {
            key.addEventListener('mousedown', () => {
                const keyCode = key.getAttribute('data-key');
                this.simulateKeyPress(keyCode);
            });
            
            key.addEventListener('mouseup', () => {
                const keyCode = key.getAttribute('data-key');
                this.simulateKeyRelease(keyCode);
            });
            
            key.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const keyCode = key.getAttribute('data-key');
                this.simulateKeyPress(keyCode);
            });
            
            key.addEventListener('touchend', (e) => {
                e.preventDefault();
                const keyCode = key.getAttribute('data-key');
                this.simulateKeyRelease(keyCode);
            });
        });

        console.log('KeyboardTester inicializado - pronto para testar teclas!');
    }

    resetCounter() {
        // Zerar todas as estatísticas
        this.keysPressed.clear();
        this.totalPresses = 0;
        
        // Remover highlight de todas as teclas
        document.querySelectorAll('.key.active, .special-key.active').forEach(key => {
            key.classList.remove('active');
        });
        
        // Resetar teste de digitação se estiver ativo
        if (this.typingTestActive) {
            this.endTypingTest();
        }
        
        // Resetar input de digitação
        const typingInput = document.getElementById('typingInput');
        if (typingInput) {
            typingInput.value = '';
        }
        
        // Resetar estatísticas de digitação
        const wpmElement = document.getElementById('wpm');
        const accuracyElement = document.getElementById('accuracy');
        if (wpmElement && accuracyElement) {
            wpmElement.textContent = '0';
            accuracyElement.textContent = '0%';
        }
        
        // Atualizar interface
        this.updateKeyboardStats();
        this.updateResults();
        
        console.log('Contadores zerados!');
    }

    handleBrowserShortcuts(e) {
        // Lista de atalhos comuns do navegador para bloquear
        const blockedShortcuts = [
            'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12',
            'Escape', 
            'Tab',
            'AltLeft', 'AltRight',
            'MetaLeft', 'MetaRight', // Tecla Windows/Command
            'ContextMenu' // Menu de contexto
        ];

        // Bloquear Ctrl+... e Alt+... combinações
        const isCtrlCombination = e.ctrlKey && (
            e.key === 'r' || e.key === 'R' || // Ctrl+R (Recarregar)
            e.key === 't' || e.key === 'T' || // Ctrl+T (Nova aba)
            e.key === 'w' || e.key === 'W' || // Ctrl+W (Fechar aba)
            e.key === 'n' || e.key === 'N' || // Ctrl+N (Nova janela)
            e.key === 'p' || e.key === 'P' || // Ctrl+P (Imprimir)
            e.key === 's' || e.key === 'S' || // Ctrl+S (Salvar)
            e.key === 'o' || e.key === 'O' || // Ctrl+O (Abrir)
            e.key === 'f' || e.key === 'F' || // Ctrl+F (Buscar)
            e.key === 'a' || e.key === 'A' || // Ctrl+A (Selecionar tudo)
            e.key === 'c' || e.key === 'C' || // Ctrl+C (Copiar)
            e.key === 'v' || e.key === 'V' || // Ctrl+V (Colar)
            e.key === 'x' || e.key === 'X' || // Ctrl+X (Recortar)
            e.key === 'z' || e.key === 'Z'    // Ctrl+Z (Desfazer)
        );

        const isAltCombination = e.altKey && (
            e.key === 'Tab' || // Alt+Tab (Alternar janelas)
            e.key === 'F4'     // Alt+F4 (Fechar)
        );

        // Bloquear tecla Windows sozinha
        const isWindowsKey = e.key === 'Meta' || e.code === 'MetaLeft' || e.code === 'MetaRight';

        // Bloquear tecla Menu de contexto
        const isContextMenu = e.key === 'ContextMenu' || e.code === 'ContextMenu';

        // Verificar se deve bloquear
        if (blockedShortcuts.includes(e.code) || isCtrlCombination || isAltCombination || isWindowsKey || isContextMenu) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            
            console.log(`Atalho bloqueado: ${e.code}${e.ctrlKey ? ' + Ctrl' : ''}${e.altKey ? ' + Alt' : ''}${e.shiftKey ? ' + Shift' : ''}`);
            
            // Ainda registrar a tecla para o teste, mas bloquear a ação do navegador
            if (!isCtrlCombination && !isAltCombination) {
                this.keysPressed.add(e.code);
                this.totalPresses++;
                this.updateKeyboardStats();
                this.highlightKey(e.code);
            }
            
            return false;
        }
    }

    handleKeyPress(e) {
        console.log('Tecla pressionada:', e.code, 'Key:', e.key);
        
        const key = e.code;
        this.keysPressed.add(key);
        this.totalPresses++;
        
        // Atualizar estatísticas
        this.updateKeyboardStats();
        
        // Destacar tecla visualmente
        this.highlightKey(key);
    }

    handleKeyRelease(e) {
        const key = e.code;
        this.unhighlightKey(key);
    }

    simulateKeyPress(keyCode) {
        console.log('Tecla simulada:', keyCode);
        this.keysPressed.add(keyCode);
        this.totalPresses++;
        this.updateKeyboardStats();
        this.highlightKey(keyCode);
    }

    simulateKeyRelease(keyCode) {
        this.unhighlightKey(keyCode);
    }

    highlightKey(keyCode) {
        const keyElement = document.querySelector(`[data-key="${keyCode}"]`);
        if (keyElement) {
            keyElement.classList.add('active');
            console.log(`Tecla ${keyCode} destacada`);
        } else {
            console.log(`Tecla ${keyCode} não encontrada no layout`);
        }
    }

    unhighlightKey(keyCode) {
        const keyElement = document.querySelector(`[data-key="${keyCode}"]`);
        if (keyElement) {
            // Usar timeout para manter o highlight visível por um tempo
            setTimeout(() => {
                keyElement.classList.remove('active');
            }, 300);
        }
    }

    updateKeyboardStats() {
        const keysPressedElement = document.getElementById('keysPressed');
        const uniqueKeysElement = document.getElementById('uniqueKeys');
        
        if (keysPressedElement && uniqueKeysElement) {
            keysPressedElement.textContent = this.totalPresses;
            uniqueKeysElement.textContent = this.keysPressed.size;
        }
        
        this.updateResults();
    }

    handleTypingTimerInput(e) {
        const input = e.target;
        let value = parseInt(input.value);
        
        if (value < 1) {
            input.value = 1;
            value = 1;
        } else if (value > 180) {
            input.value = 180;
            value = 180;
        }
        
        if (!this.typingTestActive) {
            const timerDisplay = document.getElementById('typingTimerDisplay');
            if (timerDisplay) {
                timerDisplay.textContent = `${value}s`;
            }
        }
    }

    handleTypingTimerChange(e) {
        this.handleTypingTimerInput(e);
    }

    startTypingTest() {
        if (this.typingTestActive) return;
        
        const timerInput = document.getElementById('typingTimer');
        let totalTime = parseInt(timerInput.value) || 60;
        
        if (totalTime < 1) {
            totalTime = 1;
            timerInput.value = 1;
        } else if (totalTime > 180) {
            totalTime = 180;
            timerInput.value = 180;
        }
        
        this.typingTestActive = true;
        this.typingTimeLeft = totalTime;
        this.typingStats = {
            correctChars: 0,
            totalChars: 0,
            startTime: Date.now()
        };
        
        const typingInput = document.getElementById('typingInput');
        const startButton = document.getElementById('startTypingTest');
        const timerDisplay = document.getElementById('typingTimerDisplay');
        
        if (typingInput && startButton && timerDisplay) {
            // Atualizar interface
            typingInput.disabled = false;
            typingInput.value = '';
            typingInput.focus();
            startButton.disabled = true;
            startButton.textContent = 'Teste em Andamento...';
            timerInput.disabled = true;
            timerDisplay.textContent = `${this.typingTimeLeft}s`;
            
            // Resetar estatísticas
            const wpmElement = document.getElementById('wpm');
            const accuracyElement = document.getElementById('accuracy');
            if (wpmElement && accuracyElement) {
                wpmElement.textContent = '0';
                accuracyElement.textContent = '0%';
            }
            
            this.typingTimer = setInterval(() => {
                this.typingTimeLeft--;
                timerDisplay.textContent = `${this.typingTimeLeft}s`;
                
                if (this.typingTimeLeft <= 0) {
                    this.endTypingTest();
                }
            }, 1000);
        }
    }

    handleTypingInput(e) {
        if (!this.typingTestActive) return;
        
        const input = e.target;
        const originalTextElement = document.getElementById('typingText');
        
        if (!originalTextElement) return;
        
        const originalText = originalTextElement.textContent;
        const typedText = input.value;
        
        this.typingStats.totalChars = typedText.length;
        this.typingStats.correctChars = 0;
        
        // Calcular caracteres corretos
        for (let i = 0; i < typedText.length; i++) {
            if (i < originalText.length && typedText[i] === originalText[i]) {
                this.typingStats.correctChars++;
            }
        }
        
        this.updateTypingStats();
    }

    updateTypingStats() {
        const elapsedTime = (Date.now() - this.typingStats.startTime) / 1000 / 60; // em minutos
        const wpm = elapsedTime > 0 ? Math.round((this.typingStats.correctChars / 5) / elapsedTime) : 0;
        const accuracy = this.typingStats.totalChars > 0 ? 
            Math.round((this.typingStats.correctChars / this.typingStats.totalChars) * 100) : 0;
        
        const wpmElement = document.getElementById('wpm');
        const accuracyElement = document.getElementById('accuracy');
        
        if (wpmElement && accuracyElement) {
            wpmElement.textContent = wpm;
            accuracyElement.textContent = `${accuracy}%`;
        }
        
        this.updateResults();
    }

    endTypingTest() {
        clearInterval(this.typingTimer);
        this.typingTestActive = false;
        
        const typingInput = document.getElementById('typingInput');
        const startButton = document.getElementById('startTypingTest');
        const timerInput = document.getElementById('typingTimer');
        
        if (typingInput && startButton && timerInput) {
            // Restaurar interface
            typingInput.disabled = true;
            startButton.disabled = false;
            startButton.textContent = 'Iniciar Teste';
            timerInput.disabled = false;
        }
        
        this.updateResults();
    }

    updateResults() {
        const resultsContent = document.getElementById('resultsContent');
        if (!resultsContent) return;
        
        const keysTested = this.keysPressed.size;
        const typingSpeed = parseInt(document.getElementById('wpm')?.textContent || '0');
        const accuracy = document.getElementById('accuracy')?.textContent || '0%';
        
        if (keysTested > 0 || typingSpeed > 0) {
            resultsContent.innerHTML = `
                <div style="width: 100%;">
                    <div class="result-grid">
                        <div class="result-item">
                            <h3>Teclas Testadas</h3>
                            <div class="result-value">${keysTested}</div>
                            <div class="result-subtext">Teclas únicas pressionadas</div>
                        </div>
                        <div class="result-item">
                            <h3>Velocidade</h3>
                            <div class="result-value">${typingSpeed}</div>
                            <div class="result-subtext">Palavras por minuto</div>
                        </div>
                        <div class="result-item">
                            <h3>Precisão</h3>
                            <div class="result-value">${accuracy}</div>
                            <div class="result-subtext">Taxa de acerto</div>
                        </div>
                    </div>
                    ${keysTested >= 20 && typingSpeed > 0 ? 
                        '<div class="success-message">Todos os testes realizados com sucesso!</div>' : 
                        '<div class="warning-message">Continue testando para melhores resultados</div>'
                    }
                </div>
            `;
        } else {
            resultsContent.innerHTML = `
                <div style="width: 100%;">
                    <p>Pressione algumas teclas e faça o teste de digitação para ver os resultados</p>
                </div>
            `;
        }
    }
}

// Inicializar o tester quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    console.log('Página carregada - inicializando KeyboardTester...');
    new KeyboardTester();
});