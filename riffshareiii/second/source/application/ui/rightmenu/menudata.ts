type MenuInfo = {
	text: string;
	lightTitle?: boolean;
	noLocalization?: boolean;
	focused?: boolean;
	//opened?: boolean;
	children?: MenuInfo[];
	sid?: string;
	onClick?: () => void;
	onMenuItemDrag?: (x: number, y: number) => void;
	onSubClick?: () => void;
	onFolderCloseOpen?: () => void;
	itemStates?: string[];
	selectedState?: number;
	//dragCircle?: boolean;
	//dragSquare?: boolean;
	//dragTriangle?: boolean;
	highlight?: string;
	menuTop?: number;
	url?: string;
	itemKind: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;
};

let menuItemsData: MenuInfo[] | null = null;

let menuPointActions: MenuInfo = {
	text: localMenuActionsFolder
	, onFolderCloseOpen: () => {
		if (globalCommandDispatcher.cfg()) {
			if (menuPointActions.itemKind == kindClosedFolder) {
				globalCommandDispatcher.cfg().data.menuActions = true;
			} else {
				globalCommandDispatcher.cfg().data.menuActions = false;
			}
		}
	}
	, itemKind: kindClosedFolder
};
/*
let menuPointStore: MenuInfo = {
	text: 'snippets'
	, onFolderCloseOpen: () => {
		if (globalCommandDispatcher.cfg()) {
			if (menuPointStore.itemKind == kindClosedFolder) {
				globalCommandDispatcher.cfg().data.menuClipboard = true;
			} else {
				globalCommandDispatcher.cfg().data.menuClipboard = false;
			}
		}
	}
	, itemKind: kindClosedFolder
};
*/
/*
let menuPointPerformers: MenuInfo = {
	text: localMenuPerformersFolder
	, onFolderOpen: () => {
		//console.log('performers');
	}
};*/
/*
let menuPointFilters: MenuInfo = {
	text: localMenuFiltersFolder
	, onFolderOpen: () => {
		//console.log('filters');
	}

};*/
/*
let menuPointSamplers: MenuInfo = {
	text: localMenuSamplersFolder
	, onFolderOpen: () => {
		//console.log('samplers');
	}
};*/
let copyToClipboard: MenuInfo = {
	text: localMenuCopySelection
	, onClick: () => {
		globalCommandDispatcher.copySelectionToClipboard()
	}
	, itemStates: [icon_sound_loud]
	, onSubClick: () => {
		//console.log('whole clipboard');
		if (globalCommandDispatcher.clipboardData) {
			//	globalCommandDispatcher.playWholeClipboard();
			globalCommandDispatcher.stopPlay();
			setTimeout(() => {
				if (globalCommandDispatcher.clipboardData) {
					globalCommandDispatcher.lockPlayCallback = true;
					globalCommandDispatcher.clipboardData.selectedPart = { startMeasure: -1, endMeasure: -1 };
					globalCommandDispatcher.playPosition = 0;
					globalCommandDispatcher.setupAndStartPlay(globalCommandDispatcher.clipboardData);
				}
			}, 123);
		}
	}
	, itemKind: kindAction2
};
let refreshMixerItemFocus: WaitDoIfNoOthers = new WaitDoIfNoOthers();
let menuPointClipboard: MenuInfo = {
	text: localMenuClipboard
	, onFolderCloseOpen: () => {
		if (menuPointClipboard.itemKind == kindClosedFolder) {
			globalCommandDispatcher.cfg().data.menuClipboard = true;
		} else {
			globalCommandDispatcher.cfg().data.menuClipboard = false;
		}
	}
	, itemKind: kindClosedFolder
	, children: [copyToClipboard]
};
let menuPointAddPlugin: MenuInfo = {
	text: localMenuNewPlugin
	, onFolderCloseOpen: () => {
		if (globalCommandDispatcher.cfg()) {
			if (menuPointAddPlugin.itemKind == kindClosedFolder) {
				globalCommandDispatcher.cfg().data.menuPlugins = true;
			} else {
				globalCommandDispatcher.cfg().data.menuPlugins = false;
			}
		}
	}
	, itemKind: kindClosedFolder
};
let menuPointSettings: MenuInfo = {
	text: localMenuItemSettings, onFolderCloseOpen: () => {
		if (globalCommandDispatcher.cfg()) {
			if (menuPointSettings.itemKind == kindClosedFolder) {
				globalCommandDispatcher.cfg().data.menuSettings = true;
			} else {
				globalCommandDispatcher.cfg().data.menuSettings = false;
			}
		}
	}, children: [
		/*{
			text: localMenuNewEmptyProject, onClick: () => {
				globalCommandDispatcher.newEmptyProject();
			}, itemKind: kindAction
		}, */{
			text: localMenuSize, children: [
				{
					text: localMenuNormalFont, onClick: () => {
						startLoadCSSfile('theme/sizesmall.css');
						globalCommandDispatcher.changeTapSize(1);
					}, itemKind: kindAction
				}, {
					text: localMenuBigFont, onClick: () => {
						startLoadCSSfile('theme/sizebig.css');
						globalCommandDispatcher.changeTapSize(1.5);
					}
					, itemKind: kindAction
				}, {
					text: localMenuHugeFont, onClick: () => {
						startLoadCSSfile('theme/sizehuge.css');
						globalCommandDispatcher.changeTapSize(4);
					}
					, itemKind: kindAction
				}

			], itemKind: kindClosedFolder
		}, {
			text: localMenuColors, children: [
				{
					text: 'Minium', noLocalization: true, onClick: () => {
						globalCommandDispatcher.setThemeColor('red1');//'theme/colordarkred.css');
					}, itemKind: kindAction
				}, {
					text: 'Greenstone', noLocalization: true, onClick: () => {
						globalCommandDispatcher.setThemeColor('green1');//'theme/colordarkgreen.css');
					}, itemKind: kindAction
				}, {
					text: 'Deep', noLocalization: true, onClick: () => {
						globalCommandDispatcher.setThemeColor('blue1');//'theme/colordarkblue.css');
					}, itemKind: kindAction
				}, {
					text: 'Neon', noLocalization: true, onClick: () => {
						globalCommandDispatcher.setThemeColor('neon1');
					}, itemKind: kindAction
				}
				, {
					text: 'Gjel', noLocalization: true, onClick: () => {
						globalCommandDispatcher.setThemeColor('light1');
					}, itemKind: kindAction
				}
				, {
					text: 'Vorot', noLocalization: true, onClick: () => {
						globalCommandDispatcher.setThemeColor('light2');
					}, itemKind: kindAction
				}
				, {
					text: 'Bereza', noLocalization: true, onClick: () => {
						globalCommandDispatcher.setThemeColor('light3');
					}, itemKind: kindAction
				}, {
					text: 'Colorizer', noLocalization: true, onClick: () => {
						globalCommandDispatcher.setThemeColor('color');
					}, itemKind: kindAction
				}
			], itemKind: kindClosedFolder
		}/*, {
			text: 'Language', children: [
				{
					text: 'Russian', onClick: () => {
						globalCommandDispatcher.setThemeLocale('ru', 1);
					}, itemKind: kindAction
				}, {
					text: 'English', onClick: () => {
						globalCommandDispatcher.setThemeLocale('en', 1);
					}, itemKind: kindAction
				}, {
					text: 'kitaiskiy', onClick: () => {
						globalCommandDispatcher.setThemeLocale('zh', 1.5);
					}, itemKind: kindAction
				}
			], itemKind: kindClosedFolder
		}*/
		, {
			text: localMenuOther, children: [{
				text: localMenuClearUndoRedo, onClick: () => {
					globalCommandDispatcher.clearUndo();
					globalCommandDispatcher.clearRedo();
				}, itemKind: kindAction
			}, {
				text: localMenuDebugPlugin, onClick: () => {
					globalCommandDispatcher.promptPluginInfoDebug();
				}, itemKind: kindAction
			}
			], itemKind: kindClosedFolder
		}
	], itemKind: kindClosedFolder
};
/*
let menuPointInsTracks: MenuInfo = {
	text: localMenuInsTracksFolder
	, onFolderCloseOpen: () => {
		if (globalCommandDispatcher.cfg()) {
			if (menuPointInsTracks.itemKind == kindClosedFolder) {
				globalCommandDispatcher.cfg().data.menuPerformers = true;
			} else {
				globalCommandDispatcher.cfg().data.menuPerformers = false;
			}
		}
	}, itemKind: kindClosedFolder
};
let menuPointDrumTracks: MenuInfo = {
	text: localMenuDrumTracksFolder
	, onFolderCloseOpen: () => {
		if (globalCommandDispatcher.cfg()) {
			if (menuPointDrumTracks.itemKind == kindClosedFolder) {
				globalCommandDispatcher.cfg().data.menuSamplers = true;
			} else {
				globalCommandDispatcher.cfg().data.menuSamplers = false;
			}
		}
	}
	, itemKind: kindClosedFolder
};
let menuPointFxTracks: MenuInfo = {
	text: localMenuFxTracksFolder
	, onFolderCloseOpen: () => {
		if (globalCommandDispatcher.cfg()) {
			if (menuPointFxTracks.itemKind == kindClosedFolder) {
				globalCommandDispatcher.cfg().data.menuFilters = true;
			} else {
				globalCommandDispatcher.cfg().data.menuFilters = false;
			}
		}
	}
	, itemKind: kindClosedFolder
};
*/

/*
let menuPlayStop: MenuInfo = {
	text: localMenuPlay
	, onClick: () => {
		//console.log('start/stop');
		globalCommandDispatcher.toggleStartStop();
		menuItemsData = null;
	}
};*/
function findNearestFilterByKind(idx: number, kind: string): Zvoog_FilterTarget {
	let nearest = 987654;
	if (globalCommandDispatcher.cfg().data.filters[idx].kind == kind) {
		nearest = idx;
	}
	for (let ii = 0; ii < globalCommandDispatcher.cfg().data.filters.length; ii++) {
		if (globalCommandDispatcher.cfg().data.filters[ii].kind == kind) {
			if (Math.abs(nearest - ii) < nearest) {
				nearest = ii;
			}
		}
	}

	return globalCommandDispatcher.cfg().data.filters[nearest];

}
function fillClipboardList() {
	//console.log('fillClipboardList', globalCommandDispatcher.clipboard);
	menuPointClipboard.children = [copyToClipboard];
	if (globalCommandDispatcher.clipboardData) {
		let noSolo = !globalCommandDispatcher.soloOnly();
		/*let noSolo = true;
		for (let ii = 0; ii < globalCommandDispatcher.clipboardData.tracks.length; ii++) {
			let track = globalCommandDispatcher.clipboardData.tracks[ii];
			if (track.performer.state == 2) {
				noSolo = false;
				break;
			}
		}
		for (let ii = 0; ii < globalCommandDispatcher.clipboardData.percussions.length; ii++) {
			let percussion = globalCommandDispatcher.clipboardData.percussions[ii];
			if (percussion.sampler.state == 2) {
				noSolo = false;
				break;
			}
		}
*/
		let mm: Zvoog_MetreMathType = MMUtil();
		let pasteWidth = 0;
		for (let ii = 0; ii < globalCommandDispatcher.clipboardData.timeline.length; ii++) {
			let timebar = globalCommandDispatcher.clipboardData.timeline[ii];
			if (!(timebar)) {
				timebar = {
					tempo: 120, metre: { count: 4, part: 4 }
					//, modality: { tonic: { step: 0, shift: 0 }, mode: [], chord: [] } 
					//, chordNameHint: ''
				}
			}
			pasteWidth = pasteWidth + mm.set(timebar.metre).duration(timebar.tempo) * globalCommandDispatcher.cfg().widthDurationRatio;
		}


		for (let ii = 0; ii < globalCommandDispatcher.clipboardData.tracks.length; ii++) {
			let track = globalCommandDispatcher.clipboardData.tracks[ii];
			if ((track.performer.state == 0 && noSolo) || track.performer.state == 2) {
				let empty = true;
				for (let kk = 0; kk < track.measures.length; kk++) {
					if (track.measures[kk].chords.length > 0) {
						empty = false;
						break;
					}
				}
				if (!empty) {
					let info: MenuInfo = { text: track.title, noLocalization: true, itemKind: kindDraggableSquare2 };
					let tri: TileRectangle = { x: 0, y: 0, w: 11, h: 1, css: 'pasteDragItem' };
					//let focustri: TileRectangle = { x: 0, y: 0, w: 11, h: 1, css: 'pasteDragFocus' };
					let dragger: DragMenuItemUtil = new DragMenuItemUtil(tri, info
						//onDone
						, (xx: number, yy: number) => {
							//console.log('ondone', xx, yy);
							let startX = globalCommandDispatcher.cfg().leftPad + globalCommandDispatcher.cfg().timelineWidth() + globalCommandDispatcher.cfg().padGridFan;
							let mm: Zvoog_MetreMathType = MMUtil();
							let barIdx: number = globalCommandDispatcher.cfg().data.timeline.length - 1;
							let ww = 0;
							for (let jj = 0; jj < globalCommandDispatcher.cfg().data.timeline.length; jj++) {
								let timebar = globalCommandDispatcher.cfg().data.timeline[jj];
								ww = ww + mm.set(timebar.metre).duration(timebar.tempo) * globalCommandDispatcher.cfg().widthDurationRatio;
								if (xx + startX < ww) {
									barIdx = jj;
									break;
								}
							}
							//console.log('dnd percussion', barIdx, yy);
							let nearIdx = globalCommandDispatcher.cfg().data.farorder[0];
							nearIdx = nearIdx ? nearIdx : 0;
							//console.log('nearIdx', nearIdx,'farorder',globalCommandDispatcher.cfg().data.farorder,'tracks',globalCommandDispatcher.cfg().data.tracks);
							let to = globalCommandDispatcher.cfg().data.tracks[nearIdx].measures;
							globalCommandDispatcher.exe.commitProjectChanges(['tracks', nearIdx], () => {
								if (globalCommandDispatcher.clipboardData) {
									console.log(track.measures);
									for (let pp = 0; pp < globalCommandDispatcher.clipboardData.timeline.length; pp++) {
										if (barIdx + pp < to.length) {
											let from = track.measures[pp];
											for (let tt = 0; tt < from.chords.length; tt++) {
												if (barIdx + pp < to.length) {
													if (from.chords[tt]) {
														let fromChord = JSON.parse(JSON.stringify(from.chords[tt]));
														to[barIdx + pp].chords.push(fromChord);
													}
												}
											}
										}
									}
								}
								globalCommandDispatcher.fullProjectCheckUp(globalCommandDispatcher.cfg().data);
							});
						}
						//onDrag
						, (xx: number, yy: number, zz: number) => {
							//console.log('onDrag', xx, yy, zz);
							tri.h = 12 * globalCommandDispatcher.cfg().notePathHeight * globalCommandDispatcher.cfg().octaveDrawCount / zz;
							tri.w = pasteWidth / zz;
							//console.log('tri', tri);
						}
						, (zz: number) => { }
					);
					info.onMenuItemDrag = dragger.doDrag.bind(dragger);
					info.itemStates = [icon_sound_low];
					info.onSubClick = () => {
						//console.log('track', ii);
						if (globalCommandDispatcher.clipboardData) {
							let cliproject = JSON.parse(JSON.stringify(globalCommandDispatcher.clipboardData));
							cliproject.percussions = [];
							cliproject.tracks = [cliproject.tracks[ii]];
							globalCommandDispatcher.stopPlay();
							setTimeout(() => {
								if (cliproject) {
									globalCommandDispatcher.lockPlayCallback = true;
									globalCommandDispatcher.setupAndStartPlay(cliproject);
								}
							}, 123);
						}
					};

					menuPointClipboard.children.push(info);
				}
			}
		}
		for (let ii = 0; ii < globalCommandDispatcher.clipboardData.percussions.length; ii++) {
			let percussion = globalCommandDispatcher.clipboardData.percussions[ii];
			if ((percussion.sampler.state == 0 && noSolo) || percussion.sampler.state == 2) {
				let empty = true;
				for (let kk = 0; kk < percussion.measures.length; kk++) {
					if (percussion.measures[kk].skips.length > 0) {
						empty = false;
						break;
					}
				}
				if (!empty) {
					let info: MenuInfo = { text: percussion.title, noLocalization: true, itemKind: kindDraggableTriangle2 };
					let tri: TileRectangle = { x: 0, y: 0, w: 11, h: 1, css: 'pasteDragItem' };
					//let focustri: TileRectangle = { x: 0, y: 0, w: 11, h: 1, css: 'pasteDragFocus' };
					let dragger: DragMenuItemUtil = new DragMenuItemUtil(tri, info, (xx: number, yy: number) => {
						let startX = globalCommandDispatcher.cfg().leftPad + globalCommandDispatcher.cfg().timelineWidth() + globalCommandDispatcher.cfg().padGridFan;
						let mm: Zvoog_MetreMathType = MMUtil();
						let barIdx: number = globalCommandDispatcher.cfg().data.timeline.length - 1;
						let ww = 0;
						for (let jj = 0; jj < globalCommandDispatcher.cfg().data.timeline.length; jj++) {
							let timebar = globalCommandDispatcher.cfg().data.timeline[jj];
							ww = ww + mm.set(timebar.metre).duration(timebar.tempo) * globalCommandDispatcher.cfg().widthDurationRatio;
							if (xx + startX < ww) {
								barIdx = jj;
								break;
							}
						}
						let startY = Math.round((yy - globalCommandDispatcher.cfg().padGrid2Sampler - globalCommandDispatcher.cfg().gridHeight()) / globalCommandDispatcher.cfg().samplerDotHeight);
						if (startY < 0) {
							startY = 0;
						}
						if (startY > globalCommandDispatcher.cfg().data.percussions.length - 1) {
							startY = globalCommandDispatcher.cfg().data.percussions.length - 1;
						}
						//console.log(startY);
						if (startY >= 0 && startY < globalCommandDispatcher.cfg().data.percussions.length) {
							let to = globalCommandDispatcher.cfg().data.percussions[startY].measures;
							globalCommandDispatcher.exe.commitProjectChanges(['percussions', startY], () => {
								if (globalCommandDispatcher.clipboardData) {
									for (let pp = 0; pp < globalCommandDispatcher.clipboardData.timeline.length; pp++) {
										if (barIdx + pp < to.length) {
											let from = percussion.measures[pp];
											for (let tt = 0; tt < from.skips.length; tt++) {
												if (from.skips[tt]) {
													let fromIt = JSON.parse(JSON.stringify(from.skips[tt]));
													to[barIdx + pp].skips.push(fromIt);
												}
											}
										}
									}
								}
								globalCommandDispatcher.fullProjectCheckUp(globalCommandDispatcher.cfg().data);
							});
						}
					}, (xx: number, yy: number, zz: number) => {
						tri.h = globalCommandDispatcher.cfg().samplerDotHeight / zz;
						tri.w = pasteWidth / zz;
					}, (zz: number) => { });
					info.onMenuItemDrag = dragger.doDrag.bind(dragger);
					info.itemStates = [icon_sound_low];
					info.onSubClick = () => {
						//console.log('drum', ii);
						if (globalCommandDispatcher.clipboardData) {
							let cliproject = JSON.parse(JSON.stringify(globalCommandDispatcher.clipboardData));
							cliproject.tracks = [];
							cliproject.percussions = [cliproject.percussions[ii]];
							globalCommandDispatcher.stopPlay();
							setTimeout(() => {
								if (cliproject) {
									globalCommandDispatcher.lockPlayCallback = true;
									globalCommandDispatcher.setupAndStartPlay(cliproject);
								}
							}, 123);
						}
					};
					menuPointClipboard.children.push(info);
					/*menuPointClipboard.children.push({
						text: percussion.title
						, noLocalization: true
						, onDrag: () => {
							console.log('onDrag', percussion.title);
						}
						, itemKind: kindDraggableTriangle
					});*/
				}
			}
		}
		for (let ii = 0; ii < globalCommandDispatcher.clipboardData.filters.length; ii++) {
			let filter = globalCommandDispatcher.clipboardData.filters[ii];
			if (filter.state == 0) {
				let empty = true;
				for (let kk = 0; kk < filter.automation.length; kk++) {
					if (filter.automation[kk].changes.length > 0) {
						empty = false;
						break;
					}
				}
				if (!empty) {
					let info: MenuInfo = { text: filter.title, noLocalization: true, itemKind: kindDraggableCircle2 };
					let tri: TileRectangle = { x: 0, y: 0, w: 11, h: 1, css: 'pasteDragItem' };
					//let focustri: TileRectangle = { x: 0, y: 0, w: 11, h: 1, css: 'pasteDragFocus' };
					let dragger: DragMenuItemUtil = new DragMenuItemUtil(tri, info, (xx: number, yy: number) => {








						let startX = globalCommandDispatcher.cfg().leftPad + globalCommandDispatcher.cfg().timelineWidth() + globalCommandDispatcher.cfg().padGridFan;
						let mm: Zvoog_MetreMathType = MMUtil();
						let barIdx: number = globalCommandDispatcher.cfg().data.timeline.length - 1;
						let ww = 0;
						for (let jj = 0; jj < globalCommandDispatcher.cfg().data.timeline.length; jj++) {
							let timebar = globalCommandDispatcher.cfg().data.timeline[jj];
							ww = ww + mm.set(timebar.metre).duration(timebar.tempo) * globalCommandDispatcher.cfg().widthDurationRatio;
							if (xx + startX < ww) {
								barIdx = jj;
								break;
							}
						}/*
						let startY = Math.round((yy
							- globalCommandDispatcher.cfg().padGrid2Sampler
							- globalCommandDispatcher.cfg().gridHeight()
							- globalCommandDispatcher.cfg().padSampler2Automation
							- globalCommandDispatcher.cfg().data.percussions.length * globalCommandDispatcher.cfg().samplerDotHeight

						) / globalCommandDispatcher.cfg().samplerDotHeight);
						*/
						let startY = Math.round((yy - globalCommandDispatcher.cfg().automationTop()) / globalCommandDispatcher.cfg().samplerDotHeight);
						if (startY < 0) {
							startY = 0;
						}
						if (startY > globalCommandDispatcher.cfg().data.filters.length - 1) {
							startY = globalCommandDispatcher.cfg().data.filters.length - 1;
						}
						//let pasteTo = globalCommandDispatcher.cfg().data.filters[startY];
						let pasteTo = findNearestFilterByKind(startY, filter.kind);
						//console.log(filter,pasteTo);
						if (pasteTo.kind == filter.kind) {
							let to = pasteTo.automation;
							globalCommandDispatcher.exe.commitProjectChanges(['filters', startY], () => {
								if (globalCommandDispatcher.clipboardData) {
									for (let pp = 0; pp < globalCommandDispatcher.clipboardData.timeline.length; pp++) {
										if (barIdx + pp < to.length) {
											let from = filter.automation[pp];
											for (let tt = 0; tt < from.changes.length; tt++) {
												if (from.changes[tt]) {
													let fromIt = JSON.parse(JSON.stringify(from.changes[tt]));
													to[barIdx + pp].changes.push(fromIt);
												}
											}
										}
									}
								}
								globalCommandDispatcher.fullProjectCheckUp(globalCommandDispatcher.cfg().data);
							});

						}






					}, (xx: number, yy: number, zz: number) => {
						tri.h = globalCommandDispatcher.cfg().samplerDotHeight / zz;
						tri.w = pasteWidth / zz;
					}, (zz: number) => { });
					info.onMenuItemDrag = dragger.doDrag.bind(dragger);
					menuPointClipboard.children.push(info);
				}
			}
		}
	}
}
function setProjectPositionFanArea() {
	let position = globalCommandDispatcher.renderer.tiler.getCurrentPointPosition();
	if (position.x > -globalCommandDispatcher.cfg().timelineWidth() * globalCommandDispatcher.renderer.tiler.tapPxSize()) {
		position = {
			x: -globalCommandDispatcher.cfg().timelineWidth() * globalCommandDispatcher.renderer.tiler.tapPxSize()
			, y: position.y
			, z: position.z
		};
	}
	globalCommandDispatcher.cfg().data.position = position;
}
function addMenuItemAction(reg: MZXBX_PluginRegistrationInformation): MenuInfo {
	return {
		text: reg.label, noLocalization: true, onClick: () => {
			globalCommandDispatcher.actionPluginDialog.openActionPluginDialogFrame(reg);
		}
		, itemKind: kindAction
	};
}
function addMenuItemSampler(reg: MZXBX_PluginRegistrationInformation): MenuInfo {
	let info: MenuInfo = { text: reg.label, noLocalization: true, itemKind: kindDraggableTriangle };
	let tri: TilePolygon = { x: 0, y: 0, dots: [0, 0, 2 * 0.8 * 0.9, 0.9, 0, 2 * 0.9], css: 'rectangleDragItem' };
	let fotri: TilePolygon = { x: 0, y: 0, dots: [0, -0.5, 2, 0.6, 0, 1.8], css: 'rectangleDragFocus' };
	let dragger: DragMenuItemUtil = new DragMenuItemUtil(tri, info, (dx: number, yy: number) => {
		globalCommandDispatcher.exe.commitProjectChanges(['percussions'], () => {
			let samplerNo = findSamplerIdxByXYcurZ(dx, yy);
			let xx = dx;
			if (xx < globalCommandDispatcher.cfg().padGridFan) {
				xx = globalCommandDispatcher.cfg().padGridFan;
			}
			if (samplerNo > -1) {
				let toSamplerTrack = globalCommandDispatcher.cfg().data.percussions[samplerNo];
				toSamplerTrack.sampler.kind = reg.kind;
				toSamplerTrack.sampler.data = '';
				toSamplerTrack.sampler.id = '' + Math.random();
				let info = globalCommandDispatcher.findPluginRegistrationByKind(toSamplerTrack.sampler.kind);
				globalCommandDispatcher.samplerPluginDialog.openDrumPluginDialogFrame(samplerNo, toSamplerTrack, info);
				globalCommandDispatcher.player.clearPluginsCache();
				globalCommandDispatcher.reStartPlayIfPlay();//true);
			} else {
				globalCommandDispatcher.cfg().data.percussions.push({
					sampler: {
						id: '' + Math.random()
						, kind: reg.kind
						, data: ''
						, outputs: ['']
						, iconPosition: { x: xx, y: yy }
						, state: 0
						, hint35_81: 0
					}
					, measures: []
					, title: reg.label
				});
				setProjectPositionFanArea();
				globalCommandDispatcher.fullProjectCheckUp(globalCommandDispatcher.cfg().data);
			}

			refreshMixerItemFocus.currentID = -1;
			globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [];

			globalCommandDispatcher.renderer.tiler.updateAnchorStyle(globalCommandDispatcher.renderer.menu.dragAnchor);

		});
	}, (dx: number, dy: number, zz: number) => {
		refreshMixerItemFocus.start(200, () => {
			let samplerNo = findSamplerIdxByXYcurZ(dx, dy);
			if (samplerNo > -1) {
				let toSamplerTrack: Zvoog_PercussionTrack = globalCommandDispatcher.cfg().data.percussions[samplerNo];
				let xyz = globalCommandDispatcher.renderer.tiler.getCurrentPointPosition();
				let tapPx = globalCommandDispatcher.renderer.tiler.tapPxSize();
				let sz = globalCommandDispatcher.cfg().fanPluginIconSize
					(zoomIndexFromZoom
						(globalCommandDispatcher.renderer.tiler.getCurrentPointPosition().z))
					/ xyz.z;
				let left = globalCommandDispatcher.cfg().leftPad + globalCommandDispatcher.cfg().timelineWidth() + globalCommandDispatcher.cfg().padGridFan;
				if (window.innerWidth / tapPx > globalCommandDispatcher.cfg().wholeWidth() / xyz.z) {
					left = left + xyz.z * (window.innerWidth / tapPx - globalCommandDispatcher.cfg().wholeWidth() / xyz.z) / 2;
				}
				let top = globalCommandDispatcher.cfg().gridTop();
				if (window.innerHeight / tapPx > globalCommandDispatcher.cfg().wholeHeight() / xyz.z) {
					top = top + xyz.z * (window.innerHeight / tapPx - globalCommandDispatcher.cfg().wholeHeight() / xyz.z) / 2;
				}
				let fx = left + toSamplerTrack.sampler.iconPosition.x + xyz.x / tapPx;
				let fy = top + toSamplerTrack.sampler.iconPosition.y + xyz.y / tapPx;
				globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [fotri];
				fotri.x = fx / xyz.z - sz * 0.75;
				fotri.y = fy / xyz.z - sz * 0.75;
				fotri.dots = [0 * sz, -0.5 * sz, 2 * sz, 0.75 * sz, 0 * sz, 2 * sz];
			} else {
				globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [];
			}


			globalCommandDispatcher.renderer.tiler.resetAnchor(
				globalCommandDispatcher.renderer.menu.menuPanelInteraction
				, globalCommandDispatcher.renderer.menu.focusTargetAnchor
				, LevelModes.overlay);

		});
	}, (zz: number) => { });
	info.onMenuItemDrag = dragger.doDrag.bind(dragger);
	//menuPointChildren.push(info);
	return info;
}
function addMenuItemPerformer(reg: MZXBX_PluginRegistrationInformation): MenuInfo {
	let info: MenuInfo = { text: reg.label, noLocalization: true, itemKind: kindDraggableSquare };
	let square: TileRectangle = {
		x: 0, y: 0
		, w: 1, h: 1
		, rx: 1 / 20, ry: 1 / 20
		, css: 'rectangleDragItem'
	};
	let focusSquare: TileRectangle = {
		x: 0, y: 0
		, w: 2, h: 2
		, rx: 1 / 20, ry: 1 / 20
		, css: 'rectangleDragFocus'
	};
	let dragger: DragMenuItemUtil = new DragMenuItemUtil(square, info, (dx: number, dy: number) => {

		let trackNo = findPerformerIdxByXYcurZ(dx, dy);
		if (trackNo > -1) {
			let toPerformerTrack = globalCommandDispatcher.cfg().data.tracks[trackNo];
			globalCommandDispatcher.exe.commitProjectChanges(['tracks'], () => {
				toPerformerTrack.performer.kind = reg.kind;
				toPerformerTrack.performer.data = '';
				toPerformerTrack.performer.id = '' + Math.random();
			});
			let farNo = 0;
			let farorder = globalCommandDispatcher.calculateRealTrackFarOrder();
			for (let ff = 0; ff < farorder.length; ff++) {
				if (farorder[ff] == trackNo) {
					farNo = ff;
					break;
				}
			}
			let info = globalCommandDispatcher.findPluginRegistrationByKind(toPerformerTrack.performer.kind);
			globalCommandDispatcher.sequencerPluginDialog.openSequencerPluginDialogFrame(farNo, trackNo, toPerformerTrack, info);

			globalCommandDispatcher.player.clearPluginsCache();
			globalCommandDispatcher.reStartPlayIfPlay();//true);
		} else {

			let xx = dx;

			if (xx < globalCommandDispatcher.cfg().padGridFan) {
				xx = globalCommandDispatcher.cfg().padGridFan;
			}

			globalCommandDispatcher.exe.commitProjectChanges(['tracks'], () => {
				globalCommandDispatcher.cfg().data.tracks.push({
					performer: {
						id: '' + Math.random()
						, kind: reg.kind
						, data: ''
						, outputs: ['']
						, iconPosition: { x: xx, y: dy }
						, state: 0
						, hint1_128: 0
					}
					, measures: []
					, title: reg.label
				});

				setProjectPositionFanArea();
				globalCommandDispatcher.fullProjectCheckUp(globalCommandDispatcher.cfg().data);
			});
		}
		refreshMixerItemFocus.currentID = -1;

		globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [];

		globalCommandDispatcher.renderer.tiler.updateAnchorStyle(globalCommandDispatcher.renderer.menu.dragAnchor);

	}, (dx: number, dy: number, zz: number) => {
		refreshMixerItemFocus.start(200, () => {
			let trackNo = findPerformerIdxByXYcurZ(dx, dy);
			if (trackNo > -1) {
				let toPerformerTrack: Zvoog_MusicTrack = globalCommandDispatcher.cfg().data.tracks[trackNo];
				let xyz = globalCommandDispatcher.renderer.tiler.getCurrentPointPosition();


				let tapPx = globalCommandDispatcher.renderer.tiler.tapPxSize();

				let sz = globalCommandDispatcher.cfg().fanPluginIconSize
					(zoomIndexFromZoom
						(globalCommandDispatcher.renderer.tiler.getCurrentPointPosition().z))
					/ xyz.z;
				let left = globalCommandDispatcher.cfg().leftPad + globalCommandDispatcher.cfg().timelineWidth() + globalCommandDispatcher.cfg().padGridFan;
				if (window.innerWidth / tapPx > globalCommandDispatcher.cfg().wholeWidth() / xyz.z) {
					left = left + xyz.z * (window.innerWidth / tapPx - globalCommandDispatcher.cfg().wholeWidth() / xyz.z) / 2;
				}

				let top = globalCommandDispatcher.cfg().gridTop();

				if (window.innerHeight / tapPx > globalCommandDispatcher.cfg().wholeHeight() / xyz.z) {

					top = top + xyz.z * (window.innerHeight / tapPx - globalCommandDispatcher.cfg().wholeHeight() / xyz.z) / 2;
				}
				let fx = left + toPerformerTrack.performer.iconPosition.x + xyz.x / tapPx;
				let fy = top + toPerformerTrack.performer.iconPosition.y + xyz.y / tapPx;
				globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [focusSquare];
				focusSquare.x = fx / xyz.z - sz * 0.75;
				focusSquare.y = fy / xyz.z - sz * 0.75;
				focusSquare.w = sz * 1.5;
				focusSquare.h = sz * 1.5;
				focusSquare.rx = sz * 1.5 / 20;
				focusSquare.ry = sz * 1.5 / 20

			} else {
				globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [];
			}

			globalCommandDispatcher.renderer.tiler.resetAnchor(
				globalCommandDispatcher.renderer.menu.menuPanelInteraction
				, globalCommandDispatcher.renderer.menu.focusTargetAnchor
				, LevelModes.overlay);
		});

	}, (zz: number) => { });
	info.onMenuItemDrag = dragger.doDrag.bind(dragger);
	//menuPointAddPlugin.children.push(info);
	return info;
}
function addMenuItemFilter(reg: MZXBX_PluginRegistrationInformation): MenuInfo {
	let info: MenuInfo = { text: reg.label, noLocalization: true, itemKind: kindDraggableCircle };
	let circle: TileRectangle = { x: 0, y: 0, w: 1, h: 1, rx: 1 / 2, ry: 1 / 2, css: 'rectangleDragItem' };

	let dragger: DragMenuItemUtil = new DragMenuItemUtil(circle, info, (dx: number, yy: number) => {

		let xx = dx;
		if (xx < globalCommandDispatcher.cfg().padGridFan) {
			xx = globalCommandDispatcher.cfg().padGridFan;
		}
		globalCommandDispatcher.exe.commitProjectChanges(['filters'], () => {
			globalCommandDispatcher.cfg().data.filters.push({
				id: '' + Math.random()
				, kind: reg.kind
				, data: ''
				, outputs: ['']
				, automation: []
				, iconPosition: { x: xx, y: yy }
				, state: 0
				, title: reg.label
			});
			setProjectPositionFanArea();
			globalCommandDispatcher.fullProjectCheckUp(globalCommandDispatcher.cfg().data);
		});
	}, null, (zz: number) => { });
	info.onMenuItemDrag = dragger.doDrag.bind(dragger);
	//menuPointAddPlugin.children.push(info);
	return info;
}
function addMenuItemStem(reg: MZXBX_PluginRegistrationInformation): MenuInfo {
	let info: MenuInfo = { text: reg.label, noLocalization: true, itemKind: kindDraggableDiamond };


	let diamond: TilePolygon = {
		x: 0, y: 0, dots: [
			//0, 0
			//, 2 * 0.8 * 0.9, 0.9
			//, 0, 2 * 0.9
			0, 0.5
			, 0.5, 0
			, 1, 0.5
			, 0.5, 1
		], css: 'rectangleDragItem'
	};
	let focusDiamond: TilePolygon = { x: 0, y: 0, dots: [0, -0.5, 2, 0.6, 0, 1.8], css: 'rectangleDragFocus' };
	let dragger: DragMenuItemUtil = new DragMenuItemUtil(diamond, info, (dx: number, yy: number) => {
		globalCommandDispatcher.exe.commitProjectChanges(['patterns'], () => {
			let patternNo = findPatternIdxByXYcurZ(dx, yy);
			let xx = dx;
			if (xx < globalCommandDispatcher.cfg().padGridFan) {
				xx = globalCommandDispatcher.cfg().padGridFan;
			}
			if (patternNo > -1) {
				let toStemTrack = globalCommandDispatcher.cfg().data.patterns[patternNo];
				toStemTrack.arpeggiator.kind = reg.kind;
				toStemTrack.arpeggiator.data = '';
				toStemTrack.arpeggiator.id = '' + Math.random();
				let info = globalCommandDispatcher.findPluginRegistrationByKind(toStemTrack.arpeggiator.kind);
				globalCommandDispatcher.patternPluginDialog.openPatternPluginDialogFrame(patternNo, toStemTrack, info);
				globalCommandDispatcher.player.clearPluginsCache();
				globalCommandDispatcher.reStartPlayIfPlay();//true);
			} else {
				globalCommandDispatcher.cfg().data.patterns.push({
					arpeggiator: {
						id: '' + Math.random()
						, kind: reg.kind
						, data: ''
						, outputs: ['']
						, iconPosition: { x: xx, y: yy }
						, state: 0

					}
					, measures: []
					, title: reg.label
				});
				setProjectPositionFanArea();
				globalCommandDispatcher.fullProjectCheckUp(globalCommandDispatcher.cfg().data);
			}

			refreshMixerItemFocus.currentID = -1;
			globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [];

			globalCommandDispatcher.renderer.tiler.updateAnchorStyle(globalCommandDispatcher.renderer.menu.dragAnchor);

		});
	}, (dx: number, dy: number, zz: number) => {
		refreshMixerItemFocus.start(200, () => {
			let patNo = findPatternIdxByXYcurZ(dx, dy);
			if (patNo > -1) {
				let toPatTrack: Zvoog_PatternTrack = globalCommandDispatcher.cfg().data.patterns[patNo];
				let xyz = globalCommandDispatcher.renderer.tiler.getCurrentPointPosition();
				let tapPx = globalCommandDispatcher.renderer.tiler.tapPxSize();
				let sz = globalCommandDispatcher.cfg().fanPluginIconSize
					(zoomIndexFromZoom
						(globalCommandDispatcher.renderer.tiler.getCurrentPointPosition().z))
					/ xyz.z;
				let left = globalCommandDispatcher.cfg().leftPad + globalCommandDispatcher.cfg().timelineWidth() + globalCommandDispatcher.cfg().padGridFan;
				if (window.innerWidth / tapPx > globalCommandDispatcher.cfg().wholeWidth() / xyz.z) {
					left = left + xyz.z * (window.innerWidth / tapPx - globalCommandDispatcher.cfg().wholeWidth() / xyz.z) / 2;
				}
				let top = globalCommandDispatcher.cfg().gridTop();
				if (window.innerHeight / tapPx > globalCommandDispatcher.cfg().wholeHeight() / xyz.z) {
					top = top + xyz.z * (window.innerHeight / tapPx - globalCommandDispatcher.cfg().wholeHeight() / xyz.z) / 2;
				}
				let fx = left + toPatTrack.arpeggiator.iconPosition.x + xyz.x / tapPx;
				let fy = top + toPatTrack.arpeggiator.iconPosition.y + xyz.y / tapPx;
				globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [focusDiamond];
				focusDiamond.x = fx / xyz.z - sz * 0.75;
				focusDiamond.y = fy / xyz.z - sz * 1.0;
				//fotri.dots = [0 * sz, -0.5 * sz, 2 * sz, 0.75 * sz, 0 * sz, 2 * sz];
				focusDiamond.dots = [
					0, sz
					, sz, 0
					, 2 * sz, sz
					, sz, 2 * sz
				];
			} else {
				globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [];
			}


			globalCommandDispatcher.renderer.tiler.resetAnchor(
				globalCommandDispatcher.renderer.menu.menuPanelInteraction
				, globalCommandDispatcher.renderer.menu.focusTargetAnchor
				, LevelModes.overlay);

		});
	}, (zz: number) => { });
	info.onMenuItemDrag = dragger.doDrag.bind(dragger);


	return info;
}
function fillPluginsLists() {
	menuPointAddPlugin.children = [];
	menuPointActions.children = [];
	for (let ii = 0; ii < MZXBX_currentPlugins().length; ii++) {
		let label: string = MZXBX_currentPlugins()[ii].label;
		let purpose: string = MZXBX_currentPlugins()[ii].purpose;
		//console.log(ii,purpose,label);
		if (purpose == 'Action') {
			menuPointActions.children.push(addMenuItemAction(MZXBX_currentPlugins()[ii]));
			/*menuPointActions.children.push({
				text: label, noLocalization: true, onClick: () => {
					globalCommandDispatcher.actionPluginDialog.openActionPluginDialogFrame(MZXBX_currentPlugins()[ii]);
				}
				, itemKind: kindAction
			});*/
		} else {
			if (purpose == 'Sampler') {
				menuPointAddPlugin.children.push(addMenuItemSampler(MZXBX_currentPlugins()[ii]));
				/*
								let info: MenuInfo = { text: label, noLocalization: true, itemKind: kindDraggableTriangle };
								let tri: TilePolygon = { x: 0, y: 0, dots: [0, 0, 2 * 0.8 * 0.9, 0.9, 0, 2 * 0.9], css: 'rectangleDragItem' };
								let fotri: TilePolygon = { x: 0, y: 0, dots: [0, -0.5, 2, 0.6, 0, 1.8], css: 'rectangleDragFocus' };
								let dragger: DragMenuItemUtil = new DragMenuItemUtil(tri, info, (dx: number, yy: number) => {
									globalCommandDispatcher.exe.commitProjectChanges(['percussions'], () => {
										let samplerNo = findSamplerIdxByXYcurZ(dx, yy);
										let xx = dx;
										if (xx < globalCommandDispatcher.cfg().padGridFan) {
											xx = globalCommandDispatcher.cfg().padGridFan;
										}
										if (samplerNo > -1) {
											let toSamplerTrack = globalCommandDispatcher.cfg().data.percussions[samplerNo];
											toSamplerTrack.sampler.kind = MZXBX_currentPlugins()[ii].kind;
											toSamplerTrack.sampler.data = '';
											toSamplerTrack.sampler.id = '' + Math.random();
											let info = globalCommandDispatcher.findPluginRegistrationByKind(toSamplerTrack.sampler.kind);
											globalCommandDispatcher.samplerPluginDialog.openDrumPluginDialogFrame(samplerNo, toSamplerTrack, info);
											globalCommandDispatcher.player.clearPluginsCache();
											globalCommandDispatcher.reStartPlayIfPlay();//true);
										} else {
											globalCommandDispatcher.cfg().data.percussions.push({
												sampler: {
													id: '' + Math.random()
													, kind: MZXBX_currentPlugins()[ii].kind
													, data: ''
													, outputs: ['']
													, iconPosition: { x: xx, y: yy }
													, state: 0
													, hint35_81: 0
												}
												, measures: []
												, title: MZXBX_currentPlugins()[ii].label
											});
											setProjectPositionFanArea();
											globalCommandDispatcher.fullProjectCheckUp(globalCommandDispatcher.cfg().data);
										}
				
										refreshMixerItemFocus.currentID = -1;
										globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [];
				
										globalCommandDispatcher.renderer.tiler.updateAnchorStyle(globalCommandDispatcher.renderer.menu.dragAnchor);
				
									});
								}, (dx: number, dy: number, zz: number) => {
									refreshMixerItemFocus.start(200, () => {
										let samplerNo = findSamplerIdxByXYcurZ(dx, dy);
										if (samplerNo > -1) {
											let toSamplerTrack: Zvoog_PercussionTrack = globalCommandDispatcher.cfg().data.percussions[samplerNo];
											let xyz = globalCommandDispatcher.renderer.tiler.getCurrentPointPosition();
											let tapPx = globalCommandDispatcher.renderer.tiler.tapPxSize();
											let sz = globalCommandDispatcher.cfg().fanPluginIconSize
												(zoomIndexFromZoom
													(globalCommandDispatcher.renderer.tiler.getCurrentPointPosition().z))
												/ xyz.z;
											let left = globalCommandDispatcher.cfg().leftPad + globalCommandDispatcher.cfg().timelineWidth() + globalCommandDispatcher.cfg().padGridFan;
											if (window.innerWidth / tapPx > globalCommandDispatcher.cfg().wholeWidth() / xyz.z) {
												left = left + xyz.z * (window.innerWidth / tapPx - globalCommandDispatcher.cfg().wholeWidth() / xyz.z) / 2;
											}
											let top = globalCommandDispatcher.cfg().gridTop();
											if (window.innerHeight / tapPx > globalCommandDispatcher.cfg().wholeHeight() / xyz.z) {
												top = top + xyz.z * (window.innerHeight / tapPx - globalCommandDispatcher.cfg().wholeHeight() / xyz.z) / 2;
											}
											let fx = left + toSamplerTrack.sampler.iconPosition.x + xyz.x / tapPx;
											let fy = top + toSamplerTrack.sampler.iconPosition.y + xyz.y / tapPx;
											globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [fotri];
											fotri.x = fx / xyz.z - sz * 0.75;
											fotri.y = fy / xyz.z - sz * 0.75;
											fotri.dots = [0 * sz, -0.5 * sz, 2 * sz, 0.75 * sz, 0 * sz, 2 * sz];
										} else {
											globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [];
										}
				
				
										globalCommandDispatcher.renderer.tiler.resetAnchor(
											globalCommandDispatcher.renderer.menu.menuPanelInteraction
											, globalCommandDispatcher.renderer.menu.focusTargetAnchor
											, LevelModes.overlay);
				
									});
								}, (zz: number) => { });
								info.onMenuItemDrag = dragger.doDrag.bind(dragger);
								menuPointAddPlugin.children.push(info);
								*/
			} else {
				if (purpose == 'Performer') {
					menuPointAddPlugin.children.push(addMenuItemPerformer(MZXBX_currentPlugins()[ii]));
					/*
					let info: MenuInfo = { text: label, noLocalization: true, itemKind: kindDraggableSquare };
					let square: TileRectangle = {
						x: 0, y: 0
						, w: 1, h: 1
						, rx: 1 / 20, ry: 1 / 20
						, css: 'rectangleDragItem'
					};
					let focusSquare: TileRectangle = {
						x: 0, y: 0
						, w: 2, h: 2
						, rx: 1 / 20, ry: 1 / 20
						, css: 'rectangleDragFocus'
					};
					let dragger: DragMenuItemUtil = new DragMenuItemUtil(square, info, (dx: number, dy: number) => {

						let trackNo = findPerformerIdxByXYcurZ(dx, dy);
						if (trackNo > -1) {
							let toPerformerTrack = globalCommandDispatcher.cfg().data.tracks[trackNo];
							globalCommandDispatcher.exe.commitProjectChanges(['tracks'], () => {
								toPerformerTrack.performer.kind = MZXBX_currentPlugins()[ii].kind;
								toPerformerTrack.performer.data = '';
								toPerformerTrack.performer.id = '' + Math.random();
							});
							let farNo = 0;
							let farorder = globalCommandDispatcher.calculateRealTrackFarOrder();
							for (let ff = 0; ff < farorder.length; ff++) {
								if (farorder[ff] == trackNo) {
									farNo = ff;
									break;
								}
							}
							let info = globalCommandDispatcher.findPluginRegistrationByKind(toPerformerTrack.performer.kind);
							globalCommandDispatcher.sequencerPluginDialog.openSequencerPluginDialogFrame(farNo, trackNo, toPerformerTrack, info);

							globalCommandDispatcher.player.clearPluginsCache();
							globalCommandDispatcher.reStartPlayIfPlay();//true);
						} else {

							let xx = dx;

							if (xx < globalCommandDispatcher.cfg().padGridFan) {
								xx = globalCommandDispatcher.cfg().padGridFan;
							}

							globalCommandDispatcher.exe.commitProjectChanges(['tracks'], () => {
								globalCommandDispatcher.cfg().data.tracks.push({
									performer: {
										id: '' + Math.random()
										, kind: MZXBX_currentPlugins()[ii].kind
										, data: ''
										, outputs: ['']
										, iconPosition: { x: xx, y: dy }
										, state: 0
										, hint1_128: 0
									}
									, measures: []
									, title: MZXBX_currentPlugins()[ii].label
								});

								setProjectPositionFanArea();
								globalCommandDispatcher.fullProjectCheckUp(globalCommandDispatcher.cfg().data);
							});
						}
						refreshMixerItemFocus.currentID = -1;

						globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [];

						globalCommandDispatcher.renderer.tiler.updateAnchorStyle(globalCommandDispatcher.renderer.menu.dragAnchor);

					}, (dx: number, dy: number, zz: number) => {
						refreshMixerItemFocus.start(200, () => {
							let trackNo = findPerformerIdxByXYcurZ(dx, dy);
							if (trackNo > -1) {
								let toPerformerTrack: Zvoog_MusicTrack = globalCommandDispatcher.cfg().data.tracks[trackNo];
								let xyz = globalCommandDispatcher.renderer.tiler.getCurrentPointPosition();


								let tapPx = globalCommandDispatcher.renderer.tiler.tapPxSize();

								let sz = globalCommandDispatcher.cfg().fanPluginIconSize
									(zoomIndexFromZoom
										(globalCommandDispatcher.renderer.tiler.getCurrentPointPosition().z))
									/ xyz.z;
								let left = globalCommandDispatcher.cfg().leftPad + globalCommandDispatcher.cfg().timelineWidth() + globalCommandDispatcher.cfg().padGridFan;
								if (window.innerWidth / tapPx > globalCommandDispatcher.cfg().wholeWidth() / xyz.z) {
									left = left + xyz.z * (window.innerWidth / tapPx - globalCommandDispatcher.cfg().wholeWidth() / xyz.z) / 2;
								}

								let top = globalCommandDispatcher.cfg().gridTop();

								if (window.innerHeight / tapPx > globalCommandDispatcher.cfg().wholeHeight() / xyz.z) {

									top = top + xyz.z * (window.innerHeight / tapPx - globalCommandDispatcher.cfg().wholeHeight() / xyz.z) / 2;
								}
								let fx = left + toPerformerTrack.performer.iconPosition.x + xyz.x / tapPx;
								let fy = top + toPerformerTrack.performer.iconPosition.y + xyz.y / tapPx;
								globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [focusSquare];
								focusSquare.x = fx / xyz.z - sz * 0.75;
								focusSquare.y = fy / xyz.z - sz * 0.75;
								focusSquare.w = sz * 1.5;
								focusSquare.h = sz * 1.5;
								focusSquare.rx = sz * 1.5 / 20;
								focusSquare.ry = sz * 1.5 / 20

							} else {
								globalCommandDispatcher.renderer.menu.focusTargetAnchor.content = [];
							}

							globalCommandDispatcher.renderer.tiler.resetAnchor(
								globalCommandDispatcher.renderer.menu.menuPanelInteraction
								, globalCommandDispatcher.renderer.menu.focusTargetAnchor
								, LevelModes.overlay);
						});

					}, (zz: number) => { });
					info.onMenuItemDrag = dragger.doDrag.bind(dragger);
					menuPointAddPlugin.children.push(info);*/
				} else {
					if (purpose == 'Filter') {
						menuPointAddPlugin.children.push(addMenuItemFilter(MZXBX_currentPlugins()[ii]));
						/*
												let info: MenuInfo = { text: label, noLocalization: true, itemKind: kindDraggableCircle };
												let circle: TileRectangle = { x: 0, y: 0, w: 1, h: 1, rx: 1 / 2, ry: 1 / 2, css: 'rectangleDragItem' };
						
												let dragger: DragMenuItemUtil = new DragMenuItemUtil(circle, info, (dx: number, yy: number) => {
						
													let xx = dx;
													if (xx < globalCommandDispatcher.cfg().padGridFan) {
														xx = globalCommandDispatcher.cfg().padGridFan;
													}
													globalCommandDispatcher.exe.commitProjectChanges(['filters'], () => {
														globalCommandDispatcher.cfg().data.filters.push({
															id: '' + Math.random()
															, kind: MZXBX_currentPlugins()[ii].kind
															, data: ''
															, outputs: ['']
															, automation: []
															, iconPosition: { x: xx, y: yy }
															, state: 0
															, title: MZXBX_currentPlugins()[ii].label
														});
														setProjectPositionFanArea();
														globalCommandDispatcher.fullProjectCheckUp(globalCommandDispatcher.cfg().data);
													});
												}, null, (zz: number) => { });
												info.onMenuItemDrag = dragger.doDrag.bind(dragger);
												menuPointAddPlugin.children.push(info);
						*/
					} else {
						if (purpose == 'ActiveStem') {
							menuPointAddPlugin.children.push(addMenuItemStem(MZXBX_currentPlugins()[ii]));

						} else {

							console.log('unknown plugin kind', MZXBX_currentPlugins()[ii]);
						}
					}
				}
			}
		}
	}
}
function findPerformerIdxByXYcurZ(dx: number, dy: number): number {
	let zz = globalCommandDispatcher.renderer.tiler.getCurrentPointPosition().z;
	let zidx = zoomIndexFromZoom(zz);
	let sz = globalCommandDispatcher.cfg().fanPluginIconSize(zidx);
	for (let ii = 0; ii < globalCommandDispatcher.cfg().data.tracks.length; ii++) {
		let plugin = globalCommandDispatcher.cfg().data.tracks[ii].performer;
		if (plugin.iconPosition) {
			if (Math.abs(dx - plugin.iconPosition.x) < sz * 0.75) {
				if (Math.abs(dy - plugin.iconPosition.y) < sz * 0.75) {
					return ii;
				}
			}
		}
	}
	return -1;
}
function findSamplerIdxByXYcurZ(dx: number, dy: number): number {
	let zz = globalCommandDispatcher.renderer.tiler.getCurrentPointPosition().z;
	let zidx = zoomIndexFromZoom(zz);
	let sz = globalCommandDispatcher.cfg().fanPluginIconSize(zidx);
	for (let ii = 0; ii < globalCommandDispatcher.cfg().data.percussions.length; ii++) {
		let plugin = globalCommandDispatcher.cfg().data.percussions[ii].sampler;
		if (plugin.iconPosition) {
			if (Math.abs(dx - plugin.iconPosition.x) < sz * 0.75) {
				if (Math.abs(dy - plugin.iconPosition.y) < sz * 0.75) {
					return ii;
				}
			}
		}
	}
	return -1;
}
function findPatternIdxByXYcurZ(dx: number, dy: number): number {
	let zz = globalCommandDispatcher.renderer.tiler.getCurrentPointPosition().z;
	let zidx = zoomIndexFromZoom(zz);
	let sz = globalCommandDispatcher.cfg().fanPluginIconSize(zidx);
	for (let ii = 0; ii < globalCommandDispatcher.cfg().data.patterns.length; ii++) {
		let plugin = globalCommandDispatcher.cfg().data.patterns[ii].arpeggiator;
		if (plugin.iconPosition) {
			if (Math.abs(dx - plugin.iconPosition.x) < sz * 0.75) {
				if (Math.abs(dy - plugin.iconPosition.y) < sz * 0.75) {
					return ii;
				}
			}
		}
	}
	return -1;
}
function composeBaseMenu(): MenuInfo[] {
	/*menuPlayStop.text = localMenuPlay;
	if (globalCommandDispatcher.player) {
		if (
			(globalCommandDispatcher.player.playState().play)
			|| (globalCommandDispatcher.player.playState().loading)
		) {
			menuPlayStop.text = localMenuPause;
		}
	}*/
	fillClipboardList();
	if (menuItemsData) {
		return menuItemsData;
	} else {
		fillPluginsLists();

		menuItemsData = [
			//menuPlayStop
			//menuPointInsTracks
			//, menuPointDrumTracks
			//, menuPointFxTracks
			//, 
			{
				text: localMenuFullscreen, onClick: () => {
					globalCommandDispatcher.tryFullScreen();
				}, itemKind: kindAction
			},
			{
				text: localMenuNewEmptyProject, onClick: () => {
					globalCommandDispatcher.newEmptyProject();
				}, itemKind: kindAction
			},
			menuPointActions
			, menuPointAddPlugin
			//, menuPointStore
			, menuPointClipboard
			, menuPointSettings
			, {
				text: 'English', noLocalization: true, onClick: () => {
					globalCommandDispatcher.setThemeLocale('en', 1);
				}, itemKind: kindAction
			}, {
				text: 'Русский', noLocalization: true, onClick: () => {
					globalCommandDispatcher.setThemeLocale('ru', 1);
				}, itemKind: kindAction
			}, {
				text: '中文', noLocalization: true, onClick: () => {
					globalCommandDispatcher.setThemeLocale('zh', 1.5);
				}, itemKind: kindAction
			}
		];
		return menuItemsData;
	}
}