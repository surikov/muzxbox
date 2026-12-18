class UIToolbar {
	toolBarAnchor: TileAnchor;
	toolBarGroup: SVGElement;
	toolBarLayer: TileLayerDefinition;

	//openRightMenuButton: ToolBarButton;
	undoButton: ToolBarButton;
	redoButton: ToolBarButton;
	playStopButton: ToolBarButton;

	backHomeButton: ToolBarButton;

	toolBarRow: TileRectangle;

	toolbarLabel: TileText;

	constructor() {
		//
	}

	createToolbar(): TileLayerDefinition[] {
		console.log('createToolbar');
		/*this.openRightMenuButton = new ToolBarButton([/icon_moveright,/icon_ver_menu], 0, 2, (nn: number) => {
			globalCommandDispatcher.resetAnchor(this.toolBarGroup, this.toolBarAnchor, LevelModes.overlay);

			if (globalCommandDispatcher.cfg().data.list) {
				globalCommandDispatcher.hideRightMenu();
			} else {
				globalCommandDispatcher.showRightMenu();
			}
		});*/
		this.redoButton = new ToolBarButton([icon_redo], 0, 0.5, (nn: number) => {
			globalCommandDispatcher.exe.redo(1);
		});
		this.undoButton = new ToolBarButton([icon_undo], 0, -0.5, (nn: number) => {
			globalCommandDispatcher.exe.undo(1);
		});
		this.playStopButton = new ToolBarButton([icon_pause, icon_play], 0, 1.5, (nn: number) => {
			//console.log('playStopButton', globalCommandDispatcher.player.playState());
			//globalCommandDispatcher.toggleStartStop();
			if (globalCommandDispatcher.player.playState().play) {
				globalCommandDispatcher.stopPlay();
			} else {
				globalCommandDispatcher.setupAndStartPlay(globalCommandDispatcher.cfg().data);
			}
		});


		this.backHomeButton = new ToolBarButton([icon_home], 0, -1.5, (nn: number) => {
			console.log('goHomeBackURL', goHomeBackURL)
			if (goHomeBackURL) {
				if (goHomeBackURL.length > 7) {
					//window.location.replace(goHomeBackURL);
					window.location.href = goHomeBackURL;
				}
			}
		});


		//this.playStopButton = new ToolBarButton([icon_play, icon_pause], -1, 0, (nn: number) => {
		//	globalCommandDispatcher.toggleStartStop();
		//});
		//this.undoButton = new ToolBarButton([icon_undo], -1, 1, (nn: number) => {
		//	globalCommandDispatcher.exe.undo(1);
		//});
		//this.redoButton = new ToolBarButton([icon_redo], -1, 2, (nn: number) => {
		//	globalCommandDispatcher.exe.redo(1);
		//});
		this.toolbarLabel = { x: 0, y: 0, text: 'Test dtring for testing', css: 'firstTrackLabel05' };
		this.toolBarRow = { x: 0, y: 0, w: 4.4, h: 2, rx: 0.25, ry: 0.25, css: 'fillShadow' };
		this.toolBarGroup = (document.getElementById("toolBarPanelGroup") as any) as SVGElement;
		this.toolBarAnchor = {
			xx: 0, yy: 0, ww: 111, hh: 111
			, minZoom: zoomPrefixLevelsCSS[0].minZoom
			, beforeZoom: zoomPrefixLevelsCSS[zoomPrefixLevelsCSS.length - 1].minZoom
			, content: [
				//this.openRightMenuButton.iconLabelButton.anchor
				//, 
				this.toolbarLabel
				, this.toolBarRow
				, this.undoButton.iconLabelButton.anchor
				, this.redoButton.iconLabelButton.anchor
				, this.playStopButton.iconLabelButton.anchor
				, this.backHomeButton.iconLabelButton.anchor
			]
		};
		this.toolBarLayer = {
			g: this.toolBarGroup, anchors: [
				this.toolBarAnchor
			], mode: LevelModes.overlay
		};
		return [this.toolBarLayer];
	}
	resizeToolbar(viewWIdth: number, viewHeight: number) {
		console.log('resizeToolbar');
		this.toolBarAnchor.xx = 0;
		this.toolBarAnchor.yy = 0;
		this.toolBarAnchor.ww = viewWIdth;
		this.toolBarAnchor.hh = viewHeight;
		//this.openRightMenuButton.resize(viewWIdth, viewHeight);
		this.undoButton.resize(viewWIdth, viewHeight);
		this.redoButton.resize(viewWIdth, viewHeight);
		this.playStopButton.resize(viewWIdth, viewHeight);
		this.backHomeButton.resize(viewWIdth, viewHeight);
		this.toolBarRow.y = viewHeight - 1.1;
		this.toolBarRow.x = viewWIdth / 2 - 2.2;
		if (globalCommandDispatcher.cfg().data.tracks.length) {
			let farorder = globalCommandDispatcher.calculateRealTrackFarOrder();
			let soloOnly = globalCommandDispatcher.soloOnly();
			let css = 'firstTrackLabel05';
			if ((soloOnly && globalCommandDispatcher.cfg().data.tracks[farorder[0]].performer.state != 2)
				 || ((!soloOnly) && globalCommandDispatcher.cfg().data.tracks[farorder[0]].performer.state == 1)) {
				css = 'firstTrackMute05';
			}
			this.toolbarLabel.text = globalCommandDispatcher.cfg().data.tracks[farorder[0]].title;
			this.toolbarLabel.css = css;
			this.toolbarLabel.y = viewHeight-0.85;
			this.toolbarLabel.x = 0;
		} else {
			this.toolbarLabel.text = '';
		}
		console.log(this.toolbarLabel.text);


	}
}
