function initMiniumLoopUI() {
	new MiniumLoopUI();
}
console.log('MiniumLoopUI v1.0.3');
class MiniumLoopUI extends MZXBX_Plugin_UI {
	callbackID = '';
	volume: number = 100;
	constructor() {
		super(false);
		let slider = document.getElementById('volume');
		if (slider) {
			slider.addEventListener('input', (event) => {
				if (event) {
					if (event.target) {
						this.volume = (event.target as any).value;
						this.updateHostData('' + this.volume);
					}
				}
			});
		}
	}
	onMessageFromHost(message: MZXBX_MessageToPlugin): void {
		if ((''+message.hostData).length > 0) {
			this.volume = parseInt(message.hostData);
		}
		//this.volume = parseInt(message.hostData);
		this.refreshInfo();
	}
	refreshInfo() {
		let slider = document.getElementById('volume');
		if (slider) {
			(slider as any).value = this.volume;
		}
	}
	setText(id: string, txt: string) {
		let oo = document.getElementById(id);
		if (oo) {
			oo.innerHTML = txt;
		}
	}
	onLanguaga(enruzhId: string): void {
		if (enruzhId == 'zh') {
			this.setText('volumelabel', '音量水平');
		} else {
			if (enruzhId == 'ru') {
				this.setText('volumelabel', 'громкость');
			} else {
				this.setText('volumelabel', 'volume');
			}
		}
	}
}


