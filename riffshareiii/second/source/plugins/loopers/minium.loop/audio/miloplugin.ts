console.log('Minium Loop Arpeggiator Plugin v1.0');
class MiniumLoopPlugin implements MZXBX_ActivePatternPlugin {
	chordUtil: ChordUtil = new ChordUtil();
	volume = 100;
	launch(stemtrack: Zvoog_PatternTrack, timeline: Zvoog_SongMeasure[], comments: Zvoog_CommentMeasure[]): Zvoog_Project {
		let result: Zvoog_Project = {
			versionCode: '1'
			, title: ''
			, timeline: []
			, tracks: []
			, farorder: []
			, percussions: []
			, comments: []
			, filters: []
			, patterns: []
			, selectedPart: { startMeasure: -1, endMeasure: -1 }
			, position: { x: 0, y: 0, z: 0 }
			, list: false
			, menuPerformers: false
			, menuSamplers: false
			, menuFilters: false
			, menuActions: false
			, menuPlugins: false
			, menuClipboard: false
			, menuSettings: false
		};
		if (stemtrack.arpeggiator.data.length > 0) {
			this.volume = parseInt(stemtrack.arpeggiator.data);
		}
		this.fillProject(stemtrack, timeline, comments, result);
		return result;
	}
	fillProject(stemtrack: Zvoog_PatternTrack, timeline: Zvoog_SongMeasure[], comments: Zvoog_CommentMeasure[], toProject: Zvoog_Project) {
		console.log('fillProject');
		let wafIdx = 171;
		let newTrack: Zvoog_MusicTrack = {
			title: ''
			, measures: []
			, performer: {
				id: stemtrack.arpeggiator.id + 'track'
				, data: ''+this.volume+'/' + wafIdx + '/0'
				, kind: 'miniumpitchchord1'
				, outputs: ['']
				, iconPosition: { x: 0, y: 0 }
				, state: 0
				, hint1_128: wafIdx
			}
		};
		toProject.tracks.push(newTrack);
		let allchords: { chordText: string, start: Zvoog_Metre }[] = [];
		let tracklines: { duration: Zvoog_Metre, start: Zvoog_Metre, pitches: number[] }[] = [];
		let alllines: { duration: Zvoog_Metre, start: Zvoog_Metre, pitches: number[] }[] = [];
		let point = MMUtil();
		for (let ii = 0; ii < timeline.length; ii++) {
			newTrack.measures.push({
				chords: []
			});
			let textbar = comments[ii];
			for (let kk = 0; kk < textbar.points.length; kk++) {
				let comment = textbar.points[kk];
				if (comment.row == 0) {
					allchords.push({
						chordText: comment.text
						, start: point.plus(comment.skip).metre()
					});
				}
			}
			let stembar = stemtrack.measures[ii];
			for (let kk = 0; kk < stembar.points.length; kk++) {
				let line = stembar.points[kk];
				tracklines.push({
					start: point.plus(line.skip).metre()
					, duration: line.duration
					, pitches: []
				});
			}
			point = point.plus(timeline[ii].metre);
		}
		allchords.sort((a, b) => MMUtil().set(a.start).more(b.start) ? 1 : -1);
		tracklines.sort((a, b) => MMUtil().set(a.start).more(b.start) ? 1 : -1);

		let preLineOrNull: { duration: Zvoog_Metre, start: Zvoog_Metre, pitches: number[] } | null = null;
		for (let ii = 0; ii < tracklines.length; ii++) {
			if (preLineOrNull) {
				let preLine = preLineOrNull as { duration: Zvoog_Metre, start: Zvoog_Metre, pitches: number[] };
				if (MMUtil().set(preLine.start).plus(preLine.duration).more(tracklines[ii].start)) {
					preLine.duration = MMUtil().set(tracklines[ii].start).minus(preLine.start).metre();
				}
			}
			preLineOrNull = tracklines[ii];
		}

		for (let ii = 0; ii < tracklines.length; ii++) {
			alllines.push(tracklines[ii]);
			for (let cu = 0; cu < allchords.length; cu++) {
				let chord = allchords[cu];
				let chordStart = MMUtil().set(chord.start);
				let line = alllines[alllines.length - 1];
				if (chordStart.more(line.start) && chordStart.minus(line.start).less(line.duration)) {
					let remains = MMUtil().set(line.start).plus(line.duration).minus(chordStart).metre();
					line.duration = chordStart.minus(line.start).metre();
					alllines.push({
						start: chordStart.metre()
						, duration: remains
						, pitches: []
					});
				}
			}
		}

		for (let ii = 0; ii < alllines.length; ii++) {
			let singleLine = alllines[ii];
			for (let cu = 0; cu < allchords.length; cu++) {
				let lastChord = allchords[cu];
				if (MMUtil().set(lastChord.start).more(singleLine.start)) {
					break;
				} else {
					let pitches = this.chordUtil.pianoKeysByName(lastChord.chordText);
					singleLine.pitches = pitches.map((note => 60 + note));
				}
			}
		}
		point.set({ count: 0, part: 1 });
		for (let bb = 0; bb < timeline.length; bb++) {
			let barMetre = timeline[bb].metre;
			for (let cc = 0; cc < alllines.length; cc++) {
				let line = alllines[cc]
				if ((!point.more(line.start)) && point.plus(barMetre).more(line.start)) {
					let trackChord: Zvoog_Chord = {
						skip: MMUtil().set(line.start).minus(point).metre()
						, pitches: line.pitches
						, slides: [{ duration: line.duration, delta: 0 }]
					};
					newTrack.measures[bb].chords.push(trackChord);
				}
			}
			point = point.plus(barMetre);
		}



		/*
				point.set({ count: 0, part: 1 });
				let currentChordName = '';
				let currentTrackChord: Zvoog_Chord | null = null;
				for (let ii = 0; ii < timeline.length; ii++) {
					let barMetre = timeline[ii].metre;
					for (let pp = 0; pp < patternlines.length; pp++) {
						let line = patternlines[pp];
						if ((!point.more(line.start)) && point.plus(barMetre).more(line.start)) {
		
						}
					}
					for (let kk = 0; kk < allchords.length; kk++) {
						let chord = allchords[kk];
						if ((!point.more(chord.start)) && point.plus(barMetre).more(chord.start)) {
							currentChordName = chord.chordText;
							let pitches = this.chordUtil.pianoKeysByName(chord.chordText);
							let trackChord: Zvoog_Chord = {
								skip: MMUtil().set(chord.start).minus(point).metre()
								, pitches: pitches.map((note => 60 + note))
								, slides: [{ duration: { count: 1, part: 4 }, delta: 0 }]
							};
							newTrack.measures[ii].chords.push(trackChord);
		
						}
					}
					point = point.plus(barMetre);
				}*/
		console.log(allchords, alllines, newTrack);
	}
}
function newMiniumLoopPlugin(): MZXBX_ActivePatternPlugin {
	return new MiniumLoopPlugin();
}
