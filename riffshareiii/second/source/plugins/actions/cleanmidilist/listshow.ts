class UIShowLib {
	pageSize = 25;
	currentPage = 0;
	storeName = 'curpagelist1';
	filterName = 'curfilter1';
	callbackID = '';
	filteredlistcleanmidifiles: string[] = [];
	prefilter = '';
	inames: ChordPitchPerformerUtilMIDI = new ChordPitchPerformerUtilMIDI();
	constructor() {
		console.log('UIShowLib 1');
		this.init();
		let dt = localStorage.getItem(this.storeName);
		try {
			this.currentPage = parseInt('' + dt);
		} catch (xx) {
			console.log(xx);
		}
		let ff = localStorage.getItem(this.filterName);
		this.prefilter = ff ? ff : '';
		let filterval = document.getElementById('filterval') as any;
		if (filterval) {
			filterval.value = this.prefilter;
		}
		this.currentPage = this.currentPage ? this.currentPage : 0;
		this.filterData();
		this.setupSlider();
		this.refilllist();

	}
	init() {
		window.addEventListener('message', this.receiveHostMessage.bind(this), false);
		let msg: MZXBX_MessageToHost = {
			dialogID: this.callbackID
			, pluginData: null//parsedProject
			, done: false
			, screenWait: false
		}
		window.parent.postMessage(msg, '*');
	}
	path2label(path: string): string {

		let label = '?';
		try {
			let parts = path.split('/');
			let subs = parts[parts.length - 1].split('.');
			if (subs[subs.length - 1].toLowerCase().startsWith('g')) {
				label = parts[parts.length - 2] + ' - ' + subs[0];
				for (let kk = 1; kk < subs.length - 1; kk++) {
					label = label + '.' + subs[kk];
				}
			} else {
				label = parts[parts.length - 2] + ' - ' + parts[parts.length - 1];
			}
			label = label.replaceAll('_', ' ').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
		} catch (xx) {
			console.log('path2label', xx);
		}
		//console.log(path, label);
		return label;
	}
	receiveHostMessage(par) {
		let message: MZXBX_MessageToPlugin = par.data;
		if (this.callbackID) {
			//
		} else {
			this.callbackID = message.hostData;
			if (message.colors) {
				this.setupColors(message.colors);
			}
		}
	}
	setupColors(colors: {
		background: string// #101;
		, main: string//#9cf;
		, drag: string//#03f;
		, line: string//#ffc;
		, click: string// #c39;
	}) {
		//console.log('setipColors', colors.background, window.getComputedStyle(document.documentElement).getPropertyValue('--background-color'));
		document.documentElement.style.setProperty('--background-color', colors.background);
		document.documentElement.style.setProperty('--main-color', colors.main);
		document.documentElement.style.setProperty('--drag-color', colors.drag);
		document.documentElement.style.setProperty('--line-color', colors.line);
		document.documentElement.style.setProperty('--click-color', colors.click);
	}
	sendImportedMusicData(parsedProject: Zvoog_Project | null) {
		console.log('sendImportedMusicData', parsedProject);
		if (parsedProject) {
			var oo: MZXBX_MessageToHost = {
				dialogID: this.callbackID
				, pluginData: parsedProject
				, done: true
				, screenWait: false
			};
			window.parent.postMessage(oo, '*');
		} else {
			//alert('No parsed data');
		}
	}
	startLoad(idx: number) {
		this.showFog();

		let parts = this.filteredlistcleanmidifiles[idx].split('.');
		if (parts[parts.length - 1].toLowerCase().startsWith('g')) {
			let gpstring = 'https://daw1024.com/tabs2.8gb77000/' + this.filteredlistcleanmidifiles[idx];
			this.loadGPFromFileURL(gpstring, this.path2label(this.filteredlistcleanmidifiles[idx]));
		} else {
			let midistring = 'https://daw1024.com/clean_midi/' + this.filteredlistcleanmidifiles[idx] + '.mid';
			this.loadMIDIFromFileURL(midistring, this.path2label(this.filteredlistcleanmidifiles[idx]));
		}
		//alert('' + idx + ': ' + urlstring);
		//console.log(urlstring);
		//this.loadFromFileURL(urlstring, this.filteredlistcleanmidifiles[idx].replace('\\', ' - '));
	}
	loadMIDIFromFileURL(fileurl: string, filetitle: string) {
		//console.log('loadMIDIFromFileURL', fileurl, filetitle);
		let xmlHttpRequest = new XMLHttpRequest();
		xmlHttpRequest.open("GET", fileurl);
		xmlHttpRequest.responseType = "arraybuffer";
		let me = this;
		xmlHttpRequest.onload = (event) => {
			let arrayBuffer: ArrayBuffer = xmlHttpRequest.response as ArrayBuffer; // Note: not req.responseText
			if (arrayBuffer) {
				me.loadMIDIFromArray(arrayBuffer, filetitle);
			}
		};
		xmlHttpRequest.send(null);
	}
	loadGPFromFileURL(fileurl: string, filetitle: string) {
		console.log('loadGPFromFileURL', fileurl);
		let xmlHttpRequest = new XMLHttpRequest();
		xmlHttpRequest.open("GET", fileurl);
		xmlHttpRequest.responseType = "arraybuffer";
		let me = this;
		xmlHttpRequest.onload = (event) => {
			let arrayBuffer: ArrayBuffer = xmlHttpRequest.response as ArrayBuffer; // Note: not req.responseText
			if (arrayBuffer) {
				me.loadGPFromArray(arrayBuffer, fileurl, filetitle);
			}
		};
		xmlHttpRequest.send(null);
	}
	/*loadFromFileURL(fileurl: string, filetitle: string) {

		console.log('loadFromFileURL', filetitle, fileurl);
		if (fileurl) {
			let xmlHttpRequest = new XMLHttpRequest();
			xmlHttpRequest.open("GET", fileurl);
			xmlHttpRequest.responseType = "arraybuffer";
			let me = this;
			xmlHttpRequest.onload = (event) => {
				let arrayBuffer: ArrayBuffer = xmlHttpRequest.response as ArrayBuffer; // Note: not req.responseText
				if (arrayBuffer) {
					me.loadFromArray(arrayBuffer, filetitle);
				}
			};
			xmlHttpRequest.send(null);
		}
	}*/

	takeDrumMeasure(trackDrum: Zvoog_PercussionTrack, barNum: number): Zvoog_PercussionMeasure {
		if (trackDrum.measures[barNum]) {
			//
		} else {
			let measure: Zvoog_PercussionMeasure = {
				skips: []
			};
			trackDrum.measures[barNum] = measure;
		}
		return trackDrum.measures[barNum];
	}
	takeDrumTrack(title: string, trackDrums: Zvoog_PercussionTrack[], drumNum: number, targetId: string): Zvoog_PercussionTrack {
		if (trackDrums[drumNum]) {
			//
		} else {
			//console.log(title, drumNum);

			let idx = firstDrumKeysArrayPercussionPathsMIDI(drumNum);
			let ratio = this.findVolumeDrum(drumNum);
			let track: Zvoog_PercussionTrack = {
				title: title
				, measures: []
				//, filters: []
				//, sampler: { id: '', data: '', kind: '', outputs: [] }
				, sampler: {
					id: 'drum' + (drumNum + Math.random())
					//, data: '100/' + idx
					, data: '' + Math.round(100 * ratio) + '/' + idx
					, kind: 'miniumdrums1'
					, outputs: [targetId]
					, iconPosition: { x: 0, y: 0 }
					, state: 0
					, hint35_81: 0
				}
			};
			console.log(idx, title, ratio);
			if (idx) {
				//
			} else {
				track.sampler.outputs = [];
			}
			trackDrums[drumNum] = track;
		}
		trackDrums[drumNum].title = title + ': ' + allPercussionDrumTitlesMIDI()[drumNum];
		return trackDrums[drumNum];
	}

	beatDuration(beat: Beat): Zvoog_MetreMathType {
		let duration: Zvoog_MetreMathType = MMUtil().set({ count: 1, part: beat.duration });
		if (beat.dots > 0) {
			duration = duration.plus({ count: duration.count, part: 2 * beat.duration });
		}
		if (beat.dots > 1) {
			duration = duration.plus({ count: duration.count, part: 4 * beat.duration });
		}
		if (beat.dots > 2) {
			duration = duration.plus({ count: duration.count, part: 8 * beat.duration });
		}
		if (beat.dots > 3) {
			duration = duration.plus({ count: duration.count, part: 16 * beat.duration });
		}
		// * tupletDenominator/tupletNumerator
		//console.log(beat.id, duration, beat.tupletDenominator, beat.tupletNumerator);
		if (beat.tupletDenominator > 0 && beat.tupletNumerator > 0) {

			duration.count = Math.round((beat.tupletDenominator / beat.tupletNumerator) * 1024 * (duration.count / duration.part));
			duration.part = 1024;
			//console.log(duration);
		}
		return duration.simplyfy();
	}
	addScoreDrumsTracks(project: Zvoog_Project, scoreTrack: Track, targetId: string) {
		console.log(scoreTrack);
		let trackDrums: Zvoog_PercussionTrack[] = [];
		for (let mm = 0; mm < project.timeline.length; mm++) {
			//let mzxbxMeasure: Zvoog_TrackMeasure = { chords: [] };
			//mzxbxTrack.measures.push(mzxbxMeasure);
			for (let ss = 0; ss < scoreTrack.staves.length; ss++) {
				let staff = scoreTrack.staves[ss];
				//let tuning: number[] = staff.stringTuning.tunings;
				let bar = staff.bars[mm];
				for (let vv = 0; vv < bar.voices.length; vv++) {
					let voice = bar.voices[vv];
					let start: Zvoog_MetreMathType = MMUtil();
					for (let bb = 0; bb < voice.beats.length; bb++) {
						let beat = voice.beats[bb];
						let currentDuration = this.beatDuration(beat);
						for (let nn = 0; nn < beat.notes.length; nn++) {
							let note = beat.notes[nn];
							let drum = note.percussionArticulation;

							if (drum > 34) {
								//
							} else {

								if (scoreTrack.percussionArticulations) {
									//console.log(drum, scoreTrack.percussionArticulations);
									if (scoreTrack.percussionArticulations.length) {
										if (scoreTrack.percussionArticulations.length > drum && drum > -1) {
											let info = scoreTrack.percussionArticulations[drum];
											//console.log(drum, scoreTrack.name, info);
											drum = info.outputMidiNumber;

										}
									}
								}
							}
							//console.log(mm, bb, drum,note);

							let track = this.takeDrumTrack(scoreTrack.name, trackDrums, drum, targetId);
							let measure = this.takeDrumMeasure(track, mm);
							measure.skips.push(start.strip(32));
							/*let pitch = stringFret2pitch(note.string, note.fret, tuning);
							let chord: Zvoog_Chord = takeChord(start, mzxbxMeasure);
							let mzxbxNote: Zvoog_Note = {
								pitch: pitch
								, slides: [{
									delta: 0
									, duration: currentDuration
								}]
							};
							chord.notes.push(mzxbxNote);*/
						}
						start = start.plus(currentDuration);
					}
				}

			}
			//let bar = scoreTrack.staves
		}
		for (let mm = 0; mm < project.timeline.length; mm++) {
			for (let tt = 0; tt < trackDrums.length; tt++) {
				if (trackDrums[tt]) {
					this.takeDrumMeasure(trackDrums[tt], mm);
				}
			}
		}
		for (let tt = 0; tt < trackDrums.length; tt++) {
			if (trackDrums[tt]) {
				//console.log(trackDrums[tt]);
				project.percussions.push(trackDrums[tt]);
			}
		}
	}

	addHeaderText(text: string, label: string, firstBar: Zvoog_CommentMeasure) {
		if (text) {
			let row = firstBar.points.length;
			firstBar.points.push({ skip: { count: 0, part: 1 }, text: label + ': ' + text, row: row });
		}
	}
	addBarText(text: string, project: Zvoog_Project, barIdx: number) {
		let bar: Zvoog_CommentMeasure = project.comments[barIdx];
		if (text) {
			let row = bar.points.length;
			bar.points.push({ skip: { count: 0, part: 1 }, text: text, row: row });
		}
	}
	addScoreLyrics(project: Zvoog_Project, score: Score) {
		for (let ii = 0; ii < project.timeline.length; ii++) {
			project.comments.push({ points: [] });
		}
		let firstBar = project.comments[0];
		this.addHeaderText(score.album, 'Album', firstBar);
		this.addHeaderText(score.artist, 'Artist', firstBar);
		this.addHeaderText(score.copyright, 'Copyright', firstBar);
		this.addHeaderText(score.instructions, 'Instructions', firstBar);
		this.addHeaderText(score.music, 'Music', firstBar);
		this.addHeaderText(score.notices, 'Notices', firstBar);
		this.addHeaderText(score.subTitle, 'Subtitle', firstBar);
		this.addHeaderText(score.tab, 'Tab', firstBar);
		this.addHeaderText(score.tempoLabel, 'Tempo', firstBar);
		this.addHeaderText(score.words, 'words', firstBar);
		for (let mm = 0; mm < score.masterBars.length; mm++) {
			let mbar = score.masterBars[mm]
			if (mbar.section) {
				this.addBarText(mbar.section.text, project, mm);
			}
		}
		for (let tt = 0; tt < score.tracks.length; tt++) {
			let cutrack = score.tracks[tt];
			for (let ss = 0; ss < cutrack.staves.length; ss++) {
				let custaff = cutrack.staves[ss];
				for (let bb = 0; bb < custaff.bars.length; bb++) {
					let bar = custaff.bars[bb];
					//console.log(bb,bar);
					for (let vv = 0; vv < bar.voices.length; vv++) {
						let vox = bar.voices[vv];
						//console.log(vv,vox);
						for (let rr = 0; rr < vox.beats.length; rr++) {
							let beat = vox.beats[rr];
							//console.log(rr,beat);
							if (beat.text) {
								this.addBarText(beat.text, project, bb);
							}
							if (beat.lyrics) {
								if (beat.lyrics.length) {
									//console.log(bb,beat.lyrics);
									for (let ll = 0; ll < beat.lyrics.length; ll++) {
										this.addBarText(beat.lyrics[ll], project, bb);
									}
								}
							}
						}
					}
				}
			}
		}


	}
	stringFret2pitch(stringNum: number, fretNum: number, tuning: number[], octave: number, tone: number): number {
		//console.log(stringNum, fretNum, tuning);
		if (stringNum > 0 && stringNum <= tuning.length) {
			return tuning[tuning.length - stringNum] + fretNum;
		}
		/*
		var C = 0, Cs = 1, D = 2, Ds = 3, E = 4, F = 5, Fs = 6, G = 7, Gs = 8, A = 9, As = 10, B = 11;
		var O = 12;
		var _6th = E + O * 3, _5th = A + O * 3, _4th = D + O * 4, _3rd = G + O * 4, _2nd = B + O * 4, _1st = E + O * 5;
		if (stringNum == 1) return _6th + fretNum;
		if (stringNum == 2) return _5th + fretNum;
		if (stringNum == 3) return _4th + fretNum;
		if (stringNum == 4) return _3rd + fretNum;
		if (stringNum == 5) return _2nd + fretNum;
		if (stringNum == 6) return _1st + fretNum;
		*/
		//return -1;
		return 12 * octave + tone;
	}
	takeChord(start: Zvoog_Metre, measure: Zvoog_TrackMeasure): Zvoog_Chord {
		let startBeat = MMUtil().set(start).strip(32);
		//let startBeat = MMUtil().set(start).strip(128);
		for (let cc = 0; cc < measure.chords.length; cc++) {
			if (startBeat.equals(measure.chords[cc].skip)) {
				return measure.chords[cc];
			}
		}
		//let newChord: Zvoog_Chord = { notes: [], skip: { count: start.count, part: start.part } };
		let newChord: Zvoog_Chord = { pitches: [], slides: [], skip: { count: start.count, part: start.part } };
		measure.chords.push(newChord);
		return newChord;
	}
	cloneAndRepeat(project: Zvoog_Project, start: number, altEnd: number, end: number, count: number): number {
		console.log('repeat', start, altEnd, end, count);
		let insertPoint = end + 1;
		for (let cc = 0; cc < count - 1; cc++) {
			//console.log(cc);
			for (let mm = start; mm <= end; mm++) {
				if ((cc == count - 2) && (altEnd > -1) && (mm >= altEnd)) {
					//
				} else {
					this.cloneOneMeasure(project, mm, insertPoint);
					insertPoint++;
				}
			}
		}
		return insertPoint - 1 - end;
	}
	cloneOneMeasure(project: Zvoog_Project, from: number, to: number) {
		//console.log('clone', from, to);
		let clone = project.timeline[from];
		let oo = JSON.parse(JSON.stringify(clone));
		project.timeline.splice(to, 0, oo);
		for (let ii = 0; ii < project.tracks.length; ii++) {
			let clone = project.tracks[ii].measures[from];
			let oo = JSON.parse(JSON.stringify(clone));
			project.tracks[ii].measures.splice(to, 0, oo);
		}
		for (let ii = 0; ii < project.percussions.length; ii++) {
			let clone = project.percussions[ii].measures[from];
			let oo = JSON.parse(JSON.stringify(clone));
			project.percussions[ii].measures.splice(to, 0, oo);
		}
		for (let ii = 0; ii < project.filters.length; ii++) {
			let clone = project.filters[ii].automation[from];
			if (clone) {
				let oo = JSON.parse(JSON.stringify(clone));
				project.filters[ii].automation.splice(to, 0, oo);
			}
		}
		let clone2 = project.comments[from];
		let oo2 = JSON.parse(JSON.stringify(clone2));
		project.comments.splice(to, 0, oo2);
	}
	addRepeats(project: Zvoog_Project, score: Score) {
		let startLoop = -1;
		let altStart = -1;
		let projIdx = 0;
		for (let ii = 0; ii < score.masterBars.length; ii++) {
			//console.log(ii, projIdx);
			let scorebar = score.masterBars[ii];
			if (scorebar.isRepeatStart) {
				startLoop = ii;
				altStart = -1;
				//console.log('start', startLoop);
			}
			if (scorebar.alternateEndings) {
				//console.log('...', ii, 'endings', scorebar.alternateEndings);
				altStart = ii;
			}
			if (scorebar.isRepeatEnd) {
				//console.log('.end', ii);
				if (startLoop > -1) {
					let diff = projIdx - ii;
					projIdx = projIdx + this.cloneAndRepeat(project, startLoop + diff, altStart < 0 ? -1 : altStart + diff, ii + diff, scorebar.repeatCount);
					//console.log('..', ii, 'repeat', scorebar.repeatCount);
					//console.log(startLoop, altStart, ii, 'x', scorebar.repeatCount);
					startLoop = -1;
					altStart = -1;
				}
			}
			projIdx++;
		}
	}
	arrangeTracks(project: Zvoog_Project) {
		let wwCell = 9;
		let hhCell = 7;
		for (let ii = 0; ii < project.tracks.length; ii++) {
			//project.tracks[ii].performer.iconPosition.x = (project.tracks.length - ii - 1) * 9;
			//project.tracks[ii].performer.iconPosition.y = ii * 6;
			project.tracks[ii].performer.iconPosition = { x: (ii + 1) * wwCell * 1.1, y: ii * hhCell * 0.8 };
		}
	}
	arrangeDrums(project: Zvoog_Project) {
		let wwCell = 9;
		let hhCell = 3;
		let start = (project.tracks.length + 2) * wwCell * 1.1;
		for (let kk = 0; kk < project.percussions.length; kk++) {
			//let left = 9 * (kk + 11 + project.tracks.length);
			let top = (8 * 12 + 2 * project.percussions.length) + kk * hhCell - project.percussions.length * hhCell;
			let ss = project.percussions[kk];
			//ss.sampler.iconPosition.x = (project.percussions.length - 1 - kk) * 7 + (1 + project.tracks.length) * 9;
			//ss.sampler.iconPosition.y = 8 * 12 + project.percussions.length * 2 - (1 + kk) * 7;
			ss.sampler.iconPosition = { x: start + kk * wwCell, y: top };
		}
	}
	arrangeFilters(project: Zvoog_Project) {
		for (let ii = 0; ii < project.filters.length - 2; ii++) {
			project.filters[ii].iconPosition.x = ii * 7 + (1 + project.tracks.length) * 9 + (1 + project.percussions.length) * 7;
			project.filters[ii].iconPosition.y = ii * 7;
		}
		/*let cmp = project.filters[project.filters.length - 1];
		let eq = project.filters[project.filters.length - 2];

		cmp.iconPosition.x = project.filters.length * 7 + (1 + project.tracks.length) * 9 + (1 + project.percussions.length) * 7;
		cmp.iconPosition.y = 6 * 12;

		eq.iconPosition.x = cmp.iconPosition.x + 10;
		eq.iconPosition.y = 5 * 12;*/
	}
	addScoreInsTrack(project: Zvoog_Project, scoreTrack: Track, targetId: string) {
		//let perfkind = 'zinstr1';
		//strumMode: 0 | 1 | 2 | 3 | 4 = this.strumModeFlat;	//Flat / Down / Up / Snap / Pong
		let strummode: 0 | 1 | 2 | 3 | 4 = 0;//Flat / Down / Up / Snap / Pong
		if (scoreTrack.playbackInfo.program == 24
			|| scoreTrack.playbackInfo.program == 25
			|| scoreTrack.playbackInfo.program == 26
			|| scoreTrack.playbackInfo.program == 27
			|| scoreTrack.playbackInfo.program == 28
			|| scoreTrack.playbackInfo.program == 29
			|| scoreTrack.playbackInfo.program == 30
		) {
			//perfkind = 'zvstrumming1';
			strummode = 4;
		}
		let idxRatio = this.findVolumeInstrument(scoreTrack.playbackInfo.program);
		let iidx = idxRatio.idx;
		//let imode = this.findModeInstrument(scoreTrack.playbackInfo.program);
		let volume = 1;
		let ivolume = Math.round(volume * 100) * idxRatio.ratio;
		console.log(scoreTrack.playbackInfo.program, scoreTrack.name, idxRatio.ratio);
		//let util = new ChordPitchPerformerUtil();
		//let idata = new ChordPitchPerformerUtil().dumpParameters(ivolume, iidx, imode);
		let midiTitle = this.inames.tonechordinslist()[scoreTrack.playbackInfo.program];
		//console.log(scoreTrack.playbackInfo.program,midiTitle);
		let mzxbxTrack: Zvoog_MusicTrack = {
			title: scoreTrack.name + ': ' + midiTitle
			, measures: []
			, performer: {
				id: 'track' + scoreTrack.playbackInfo.program + Math.random()
				, data: '' + ivolume + '/' + iidx + '/' + strummode
				//, kind: perfkind
				, kind: 'miniumpitchchord1'
				, outputs: [targetId]
				, iconPosition: { x: 0, y: 0 }
				, state: 0
				, hint1_128: 0
			}
		};
		let palmMuteTrack: Zvoog_MusicTrack = {
			title: 'P.M.' + scoreTrack.name + ' ' + this.inames.tonechordinslist[scoreTrack.playbackInfo.program]
			, measures: []
			, performer: {
				id: 'track' + (scoreTrack.playbackInfo.program + Math.random())
				//, data: '' + scoreTrack.playbackInfo.program
				, data: '' + ivolume + '/' + iidx + '/0'
				//, kind: perfkind
				, kind: 'miniumpitchchord1'
				, outputs: [targetId]
				, iconPosition: { x: 0, y: 0 }
				, state: 0
				, hint1_128: 0
			}
		};
		let upTrack: Zvoog_MusicTrack = {
			title: '^' + scoreTrack.name + ' ' + this.inames.tonechordinslist[scoreTrack.playbackInfo.program]
			, measures: []
			, performer: {
				id: 'track' + (scoreTrack.playbackInfo.program + Math.random())
				, data: '' + ivolume + '/' + iidx + '/2'
				//, kind: perfkind
				, kind: 'miniumpitchchord1'
				, outputs: [targetId]
				, iconPosition: { x: 0, y: 0 }
				, state: 0
				, hint1_128: 0
			}
		};
		let downTrack: Zvoog_MusicTrack = {
			title: 'v' + scoreTrack.name + ' ' + this.inames.tonechordinslist[scoreTrack.playbackInfo.program]
			, measures: []
			, performer: {
				id: 'track' + (scoreTrack.playbackInfo.program + Math.random())
				, data: '' + ivolume + '/' + iidx + '/1'
				//, kind: perfkind
				, kind: 'miniumpitchchord1'
				, outputs: [targetId]
				, iconPosition: { x: 0, y: 0 }
				, state: 0
				, hint1_128: 0
			}
		};
		if (scoreTrack.playbackInfo.program == 29
			|| scoreTrack.playbackInfo.program == 30) {
			mzxbxTrack.performer.data = '' + ivolume + '/341/' + strummode;//'30/341';
			palmMuteTrack.performer.data = '' + (Math.round(volume * 100) * idxRatio.ratio * 0.7) + '/323/0';//'29/323';
		}
		let pmFlag = false;
		let upFlag = false;
		let downFlag = false;
		project.tracks.push(mzxbxTrack);
		for (let mm = 0; mm < project.timeline.length; mm++) {
			let mzxbxMeasure: Zvoog_TrackMeasure = { chords: [] };
			let pmMeasure: Zvoog_TrackMeasure = { chords: [] };
			let upMeasure: Zvoog_TrackMeasure = { chords: [] };
			let downMeasure: Zvoog_TrackMeasure = { chords: [] };
			mzxbxTrack.measures.push(mzxbxMeasure);
			palmMuteTrack.measures.push(pmMeasure);
			upTrack.measures.push(upMeasure);
			downTrack.measures.push(downMeasure);
			for (let ss = 0; ss < scoreTrack.staves.length; ss++) {
				let staff = scoreTrack.staves[ss];
				let tuning: number[] = staff.stringTuning.tunings;
				let bar = staff.bars[mm];
				for (let vv = 0; vv < bar.voices.length; vv++) {
					let voice = bar.voices[vv];
					let start: Zvoog_MetreMathType = MMUtil();
					for (let bb = 0; bb < voice.beats.length; bb++) {
						let beat = voice.beats[bb];
						if (beat.automations.length > 0) {
							//console.log(beat.automations, scoreTrack.name);
						}
						//beat.brushType;
						let beatDuration: Zvoog_Metre = this.beatDuration(beat);
						let noteDuration: Zvoog_Metre = MMUtil().set(beatDuration).metre();
						for (let nn = 0; nn < beat.notes.length; nn++) {
							let note = beat.notes[nn];
							//console.log(note.slideTarget,note.slideOrigin);
							if (note.isTieDestination) {
								//
							} else {
								if (note.slideOrigin) {
									//
								} else {
									let pitch = this.stringFret2pitch(note.string, note.fret, tuning, note.octave, note.tone);
									if (note.tieDestination) {
										let tiedNote: Note | null = note.tieDestination;
										while (tiedNote) {
											noteDuration = MMUtil().set(this.beatDuration(tiedNote.beat)).plus(noteDuration).metre();
											tiedNote = tiedNote.tieDestination;
										}
									}
									let slides: Zvoog_Slide[] = [{ duration: noteDuration, delta: 0 }];
									if (note.slideTarget) {
										let targetpitch = this.stringFret2pitch(note.slideTarget.string, note.slideTarget.fret
											, tuning, note.slideTarget.octave, note.slideTarget.tone);
										let targetDuration = this.beatDuration(note.slideTarget.beat).metre();
										slides = [{ duration: noteDuration, delta: targetpitch - pitch }
											, { duration: targetDuration, delta: targetpitch - pitch }];
									}
									if (note.bendType) {
										//console.log(note);
										if (note.bendPoints) {
											slides = [];
											let len = 0;
											let preOffset = 0;
											for (let bp = 0; bp < note.bendPoints.length; bp++) {
												let offset = note.bendPoints[bp].offset / 60;
												let value = note.bendPoints[bp].value / 4;
												len = offset - preOffset;
												preOffset = offset;
												slides.push({
													duration: {
														count: Math.round(1024 * noteDuration.count * len)
														, part: 1024 * noteDuration.part
													}
													, delta: value
												});
												//console.log(slides);
											}
										}
									}
									if (note.isPalmMute) {
										let pmChord: Zvoog_Chord = this.takeChord(start, pmMeasure);
										pmChord.slides = slides;
										if (pmChord.pitches.indexOf(pitch) < 0) pmChord.pitches.push(pitch);
										pmFlag = true;
									} else {
										if (beat.brushType == 1) {
											let upchord: Zvoog_Chord = this.takeChord(start, upMeasure);
											upchord.slides = slides;
											if (upchord.pitches.indexOf(pitch) < 0) upchord.pitches.push(pitch);
											upFlag = true;
										} else {
											if (beat.brushType == 2) {
												let downchord: Zvoog_Chord = this.takeChord(start, downMeasure);
												downchord.slides = slides;
												if (downchord.pitches.indexOf(pitch) < 0) downchord.pitches.push(pitch);
												downFlag = true;
											} else {
												let chord: Zvoog_Chord = this.takeChord(start, mzxbxMeasure);
												chord.slides = slides;
												if (chord.pitches.indexOf(pitch) < 0) chord.pitches.push(pitch);
											}
										}
									}
								}
							}
						}
						start = start.plus(beatDuration);
					}
				}

			}
			//let bar = scoreTrack.staves
		}
		if (pmFlag) {
			project.tracks.push(palmMuteTrack);
		}
		if (upFlag) {
			project.tracks.push(upTrack);
		}
		if (downFlag) {
			project.tracks.push(downTrack);
		}
	}
	convertScore2Project(fname: string, score: Score): Zvoog_Project {
		console.log(score);

		let project: Zvoog_Project = {
			versionCode: '1'
			, title: score.title + ' ' + fname
			, timeline: []
			, tracks: []
			, percussions: []
			, comments: []
			, filters: []
			, farorder: []
			,patterns:[]
			, selectedPart: { startMeasure: -1, endMeasure: -1 }
			, position: { x: 0, y: 0, z: 30 }
			, list: false
			, menuPerformers: false, menuSamplers: false, menuFilters: false, menuActions: false, menuPlugins: false, menuClipboard: false, menuSettings: false
		};
		let tempo = 120;
		for (let bb = 0; bb < score.masterBars.length; bb++) {
			let maBar = score.masterBars[bb];

			if (maBar.tempoAutomation) {

				if (maBar.tempoAutomation.value > 0) {
					tempo = maBar.tempoAutomation.value;
				}
			}
			let measure: Zvoog_SongMeasure = {
				tempo: tempo
				//, modality: { tonic: { step: 0, shift: 0 }, mode: [], chord: [] }
				, metre: {
					count: maBar.timeSignatureNumerator
					, part: maBar.timeSignatureDenominator
				}
			};
			project.timeline.push(measure);

		}
		let echoOutID = 'reverberation' + Math.random();
		let compresID = 'compression' + Math.random();
		for (let tt = 0; tt < score.tracks.length; tt++) {
			let scoreTrack = score.tracks[tt];
			let pp = false;
			for (let ss = 0; ss < scoreTrack.staves.length; ss++) {
				if (scoreTrack.staves[ss].isPercussion) {
					pp = true;
				}
			}
			if (pp) {
				this.addScoreDrumsTracks(project, scoreTrack, compresID);
			} else {
				this.addScoreInsTrack(project, scoreTrack, compresID);
			}
		}
		let filterEcho: Zvoog_FilterTarget = {
			id: echoOutID, title: 'Echo'
			, kind: 'miniumecho1', data: '22', outputs: ['']
			, iconPosition: {
				x: 77 + project.tracks.length * 30
				, y: project.tracks.length * 8 + 2
			}
			, automation: [], state: 0
		};
		let filterCompression: Zvoog_FilterTarget = {
			id: compresID
			, title: 'Compressor'
			, kind: 'miniumdcompressor1'
			, data: '33'
			, outputs: [echoOutID]
			, iconPosition: {
				x: 88 + project.tracks.length * 30
				, y: project.tracks.length * 8 + 2
			}
			, automation: [], state: 0
		};
		project.filters.push(filterEcho);
		project.filters.push(filterCompression);

		this.addScoreLyrics(project, score);
		//console.log(project);
		this.addRepeats(project, score);

		let tracksWidth = 9 * project.tracks.length;
		let perWidth = 9 * project.percussions.length;
		project.filters[0].iconPosition.x = 7 * 7 + tracksWidth + perWidth;
		project.filters[0].iconPosition.y = 1 * 9 + 66;
		project.filters[1].iconPosition.x = 3 * 7 + tracksWidth + perWidth;
		project.filters[1].iconPosition.y = 12;

		this.arrangeTracks(project);
		this.arrangeDrums(project);
		this.arrangeFilters(project);


		return project;


	}
	loadGPFromArray(arrayBuffer: ArrayBuffer, path: string, title: string) {
		console.log('loadGPFromArray', title);
		let settings: Settings = new Settings();
		let uint8Array: Uint8Array = new Uint8Array(arrayBuffer);
		let data: ByteBuffer = ByteBuffer.fromBuffer(uint8Array);
		let fake = { files: [''] };
		//let fileLoaderAlpha:FileLoaderAlpha=new FileLoaderAlpha(fake);
		if (path.endsWith('.gp3') || path.endsWith('.gp4') || path.endsWith('.gp5')) {
			let gp35: Gp3To5Importer = new Gp3To5Importer();
			settings.importer.encoding = 'windows-1251';
			gp35.init(data, settings);
			let score = gp35.readScore();
			let pp = this.convertScore2Project(title, score);
			this.sendImportedMusicData(pp);
		} else {
			if (path.endsWith('.gpx')) {
				let gpx: GpxImporter = new GpxImporter();
				settings.importer.encoding = 'windows-1251';
				gpx.init(data, settings);
				let score = gpx.readScore();
				let pp = this.convertScore2Project(title, score);
				this.sendImportedMusicData(pp);
			} else {
				if (path.endsWith('.gp')) {
					let gp78: Gp7To8Importer = new Gp7To8Importer();
					settings.importer.encoding = 'windows-1251';
					gp78.init(data, settings);
					let score = gp78.readScore();
					let pp = this.convertScore2Project(title, score);
					this.sendImportedMusicData(pp);
				}
			}
		}



	}
	loadMIDIFromArray(arrayBuffer: ArrayBuffer, filetitle: string | null) {
		console.log('loadMIDIFromArray', arrayBuffer);
		let title: string = filetitle ? filetitle : '?';
		let mireader: MIDIReader = new MIDIReader(title, 123, arrayBuffer);
		//this.parsedProject = mireader.project;
		//console.log('loadFromArray', this.parsedProject);
		this.sendImportedMusicData(mireader.project);
	}
	showFog() {
		let pagefog = document.getElementById('pagefog') as any;
		if (pagefog) {
			pagefog.style.display = 'block';
		}
	}
	filterData() {
		let filter = '';
		let filterval = document.getElementById('filterval') as any;
		if (filterval) {
			filter = filterval.value.toLowerCase().trim();
		}
		if (filter) {
			this.filteredlistcleanmidifiles = unfilteredlistcleanmidifiles.filter(value => value.toLowerCase().indexOf(filter) > -1);
		} else {
			this.filteredlistcleanmidifiles = unfilteredlistcleanmidifiles;
		}
		this.prefilter = filter;
		localStorage.setItem(this.filterName, '' + this.prefilter);

		let position = document.getElementById('position') as any;
		if (position) {
			position.value = this.currentPage;
			position.min = 0;
			position.max = Math.floor(this.filteredlistcleanmidifiles.length / this.pageSize);
		}
	}
	setupSlider() {
		let position = document.getElementById('position') as any;
		if (position) {
			position.value = 2;
			position.min = 0;
			position.max = Math.floor(this.filteredlistcleanmidifiles.length / this.pageSize);

			position.addEventListener('change', (event) => {
				let num = parseInt(position.value);
				//console.log(num,position.value,position);
				this.currentPage = num;
				this.refilllist();
			});
		}

	}

	moveLeft() {
		if (this.currentPage > 0) {
			this.currentPage--;
		} else {
			this.currentPage = 0;
		}
		this.refilllist();
	}
	moveRight() {
		if (this.currentPage < Math.floor(this.filteredlistcleanmidifiles.length / this.pageSize)) {
			this.currentPage++;
		} else {
			this.currentPage = Math.floor(this.filteredlistcleanmidifiles.length / this.pageSize);
		}
		this.refilllist();
	}
	refilllist() {
		this.clearlist();
		this.filterData();
		if (this.currentPage * this.pageSize > this.filteredlistcleanmidifiles.length) {
			this.currentPage = Math.floor(this.filteredlistcleanmidifiles.length / this.pageSize);
		}
		for (let ii = this.currentPage * this.pageSize; ii < this.currentPage * this.pageSize + this.pageSize; ii++) {
			this.addListItem(ii);
		}
		let numval = document.getElementById('numval');
		if (numval) {
			//console.log(pagenum,numval);
			let nn = this.currentPage + 1.0;
			numval.innerHTML = '' + nn + '/' + (1 + Math.floor(this.filteredlistcleanmidifiles.length / this.pageSize));
		}
		let position = document.getElementById('position') as any;
		if (position) {
			if (position.value != this.currentPage) {
				position.value = this.currentPage;
			}
		}
		localStorage.setItem(this.storeName, '' + this.currentPage);
	}
	addListItem(idx: number) {
		if (this.filteredlistcleanmidifiles[idx]) {
			let listitems = document.getElementById('listitems');
			if (listitems) {
				/*const aa = document.createElement("a");
				aa.textContent = listcleanmidifiles[idx].replace('\\', ' - ');
				aa.href = 'load.php?id=' + listcleanmidifiles[idx];
				const li = document.createElement("li");
				li.appendChild(aa);
				listitems.appendChild(li);
				*/
				let li = document.createElement("li");
				//li.innerText = this.filteredlistcleanmidifiles[idx].replace('\\', ' - ');
				li.innerText = this.path2label(this.filteredlistcleanmidifiles[idx]);
				li.onclick = () => {
					this.startLoad(idx);
				};
				listitems.appendChild(li);
			}
		}
	}
	clearlist() {
		let listitems = document.getElementById('listitems');
		if (listitems) {
			listitems.replaceChildren();
		}
	}


	findVolumeDrum(num: number): number {
		if(num>=35 && num<=41){
return 1;
		}
		return 0.7;
	}
	findVolumeInstrument(program: number): { idx: number, ratio: number } {
		let re = { idx: 0, ratio: 0.7 };
		let instrs = new ChordPitchPerformerUtilMIDI().tonechordinstrumentKeys();
		for (var i = 0; i < instrs.length; i++) {
			if (program == 1 * parseInt(instrs[i].substring(0, 3))) {
				re.idx = i;
				break;
			}
		}

		if (program == 16) re.ratio = 0.4;
		if (program == 17) re.ratio = 0.4;
		if (program == 18) re.ratio = 0.4;
		if (program == 19) re.ratio = 0.4;
		if (program == 20) re.ratio = 0.4;
		if (program == 21) re.ratio = 0.4;
		if (program == 22) re.ratio = 0.4;
		if (program == 23) re.ratio = 0.4;

		if (program == 24) re.ratio = 0.44;
		if (program == 26) re.ratio = 0.44;

		if (program == 27) re.ratio = 0.95;

		if (program == 28) re.ratio = 0.99;
		if (program == 29) re.ratio = 0.99;
		if (program == 30) re.ratio = 0.99;
		if (program == 31) re.ratio = 0.99;

		if (program == 32) re.ratio = 0.5;
		if (program == 33) re.ratio = 0.5;
		if (program == 34) re.ratio = 0.5;
		if (program == 35) re.ratio = 0.5;
		if (program == 36) re.ratio = 0.65;
		if (program == 37) re.ratio = 0.65;
		if (program == 38) re.ratio = 0.75;
		if (program == 39) re.ratio = 0.75;

		if (program == 48) re.ratio = 0.25;
		if (program == 49) re.ratio = 0.25;
		if (program == 50) re.ratio = 0.33;
		if (program == 51) re.ratio = 0.25;

		if (program == 65) re.ratio = 0.99;

		if (program == 80) re.ratio = 0.3;
		if (program == 89) re.ratio = 0.4;



		//console.log('program', program, 'not found set 0');
		return re;
	};
}
let uiShowLib = new UIShowLib();
