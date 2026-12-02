"use strict";
class MZXBX_Plugin_UI {
    constructor(screenWait) {
        this.dialogId = '';
        this.hostData = '';
        window.addEventListener('message', this._receiveHostMessage.bind(this), false);
        this._sendMessageToHost('', false, screenWait);
    }
    closeDialog(data) {
        this._sendMessageToHost(data, true, false);
    }
    updateHostData(data) {
        this._sendMessageToHost(data, false, false);
    }
    _sendMessageToHost(data, done, screenWait) {
        var message = {
            dialogID: this.dialogId,
            pluginData: data,
            done: done,
            screenWait: screenWait
        };
        console.log('MZXBX_Plugin_UI._sendMessageToHost', message);
        window.parent.postMessage(message, '*');
    }
    _receiveHostMessage(messageEvent) {
        let message = messageEvent.data;
        console.log('MZXBX_Plugin_UI._receiveHostMessage', message);
        if (message) {
            if (this.dialogId) {
                this.hostData = message.hostData;
                this.onMessageFromHost(message);
            }
            else {
                this.dialogId = message.hostData;
            }
            this.onLanguaga(message.langID);
            if (message.colors) {
                document.documentElement.style.setProperty('--background-color', message.colors.background);
                document.documentElement.style.setProperty('--main-color', message.colors.main);
                document.documentElement.style.setProperty('--drag-color', message.colors.drag);
                document.documentElement.style.setProperty('--line-color', message.colors.line);
                document.documentElement.style.setProperty('--click-color', message.colors.click);
            }
        }
    }
}
function initMiniumLoopUI() {
    new MiniumLoopUI();
}
console.log('MiniumLoopUI v1.0.3');
class MiniumLoopUI extends MZXBX_Plugin_UI {
    constructor() {
        super(false);
        this.callbackID = '';
        this.volume = 100;
        let slider = document.getElementById('volume');
        if (slider) {
            slider.addEventListener('input', (event) => {
                if (event) {
                    if (event.target) {
                        this.volume = event.target.value;
                        this.updateHostData('' + this.volume);
                    }
                }
            });
        }
    }
    onMessageFromHost(message) {
        if (('' + message.hostData).length > 0) {
            this.volume = parseInt(message.hostData);
        }
        this.refreshInfo();
    }
    refreshInfo() {
        let slider = document.getElementById('volume');
        if (slider) {
            slider.value = this.volume;
        }
    }
    setText(id, txt) {
        let oo = document.getElementById(id);
        if (oo) {
            oo.innerHTML = txt;
        }
    }
    onLanguaga(enruzhId) {
        if (enruzhId == 'zh') {
            this.setText('volumelabel', '音量水平');
        }
        else {
            if (enruzhId == 'ru') {
                this.setText('volumelabel', 'громкость');
            }
            else {
                this.setText('volumelabel', 'volume');
            }
        }
    }
}
