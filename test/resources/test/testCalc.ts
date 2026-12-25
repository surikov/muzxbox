//tsc testCalc.ts --lib es2015,dom

let skipRowsCount = 0;

var levelA: SVGElement;
var linesLevel: SVGElement;
var dataBalls: string[];
var datarows: BallsRow[];

let showFirstRow = true;

declare var dataName: string;
declare var rowLen: number;
declare var ballsInRow: number;

let sversion = 'v1.143 ' + dataName + ': ' + ballsInRow + '/' + rowLen;

let markX = -1;
let markY = -1;
let cellSize = 12;
//let topShift = cellSize * 21;
let topShift = cellSize * 5;
let rowsVisibleCount = 101;
let rowsAvgCount = 5;
let rowsSliceCount = rowsVisibleCount + rowsAvgCount;
let reduceRatio = 1;
let highLightMode = 1;
var calcLen = 32;
let diffWide = 5;

let blueNotGree = true;
let lastfirst: BallsRow;

let wideRange = false;

let mxdata: { ball: number, mx: number }[] = [];
let mindata: { ball: number, min: number, exists?: boolean, diff: number }[] = [];
let mincopy: { ball: number, min: number, exists?: boolean, diff: number }[] = [];

type StatBeginEnd = {
	row: number;
	left: number;
	right: number;
};

let sortedBlue: number[] = [];
let sortedGreen: number[] = [];
let sortedGrey: number[] = [];

let markLines: { fromX: number, fromY: number, toX: number, toY: number, color: string, manual: boolean, light?: boolean }[] = [];//{ fromX: 5, fromY: 6, toX: 33, toY: 22 }];
type BallsRow = {
	key: string;
	balls: number[];
};
function dumpInfo(r: number) {
	var msgp: HTMLElement = (document.getElementById('msgp') as any) as HTMLElement;
	msgp.innerText = sversion + ': ' + r;
}
function sliceRows(rows: BallsRow[], firstRowNum: number, lastRowNum: number): BallsRow[] {
	var sliced: BallsRow[] = [];
	let nn = firstRowNum;
	for (var i = firstRowNum; i <= lastRowNum; i++) {
		sliced.push(rows[nn]);
		nn = nn + reduceRatio;
	}
	return sliced;
}
function readParseStat(dataBalls: string[]): BallsRow[] {
	let dlmtr: string = '  ';
	var rows: BallsRow[] = [{
		balls: [],
		key: 'next'
	}];
	for (let i = 0; i < ballsInRow; i++) {
		rows[0].balls.push(0);
	}
	for (var i = 0; i < dataBalls.length; i++) {
		var txt = dataBalls[i].trim();
		var arr = txt.split(dlmtr);
		if (arr.length > ballsInRow - 1) {
			var row: BallsRow = {
				balls: [],
				key: ''
			};
			for (var k = 0; k < ballsInRow; k++) {
				var ballnum: number = 1 * ((arr[k] as unknown) as number);
				row.balls.push(ballnum);
			}
			row.balls.sort((a, b) => a - b);
			row.key = dataBalls[i - 1].trim();
			row.key = row.key.replace(':00', ':00 #');
			row.key = row.key.replace(':30', ':30 #');
			rows.push(row);
		}
	}
	return rows;
}
function ballExists(ball: number, row: BallsRow): boolean {
	if (row) {
		while (ball < 1) ball = ball + rowLen;
		while (ball > rowLen) ball = ball - rowLen;
		for (var i = 0; i < row.balls.length; i++) {
			if (row.balls[i] == ball) {
				return true;
			}
		}
	}
	return false;
}
function addSmallText(svg: SVGElement, x: number, y: number, txt: string) {
	var svgNS: string = "http://www.w3.org/2000/svg";
	var nd: Text = document.createTextNode(txt);
	var tx: Element = document.createElementNS(svgNS, 'text');
	tx.setAttributeNS(null, "x", '' + x);
	tx.setAttributeNS(null, "y", '' + y);
	tx.setAttributeNS(null, "font-size", "9");
	tx.setAttribute("fill", '#000000');
	svg.append(tx);
	tx.appendChild(nd);
}
function addBigText(svg: SVGElement, x: number, y: number, txt: string) {
	var svgNS: string = "http://www.w3.org/2000/svg";
	var nd: Text = document.createTextNode(txt);
	var tx: Element = document.createElementNS(svgNS, 'text');
	tx.setAttributeNS(null, "x", '' + x);
	tx.setAttributeNS(null, "y", '' + y);
	tx.setAttributeNS(null, "font-size", "12");
	tx.setAttribute("fill", '#000000');
	svg.append(tx);
	tx.appendChild(nd);
}
function addColoredText(svg: SVGElement, x: number, y: number, txt: string, color: string) {
	var svgNS: string = "http://www.w3.org/2000/svg";
	var nd: Text = document.createTextNode(txt);
	var tx: Element = document.createElementNS(svgNS, 'text');
	tx.setAttributeNS(null, "x", '' + x);
	tx.setAttributeNS(null, "y", '' + y);
	tx.setAttributeNS(null, "font-size", "11");
	tx.setAttribute("fill", color);
	svg.append(tx);
	tx.appendChild(nd);
}
function addLine(svg: SVGElement, x1: number, y1: number, x2: number, y2: number, strokeWidth: number, color: string) {
	var newLine: SVGElement = document.createElementNS('http://www.w3.org/2000/svg', 'line');
	newLine.setAttribute('x1', '' + x1);
	newLine.setAttribute('y1', '' + y1);
	newLine.setAttribute('x2', '' + x2);
	newLine.setAttribute('y2', '' + y2);
	newLine.setAttribute("stroke", color);
	newLine.setAttribute("stroke-width", '' + strokeWidth);
	newLine.setAttribute("stroke-linecap", 'round');
	svg.append(newLine);
}
function composeLine(svg: SVGElement, x1: number, y1: number, x2: number, y2: number, strokeWidth: number, color: string) {
	if (isNaN(x1) || isNaN(x2) || isNaN(y1) || isNaN(y2)) {
		console.log('wrong composeLine', x1, x2, y1, y2);
	} else {
		addLine(svg, x1, y1, x2, y2, strokeWidth / 2, color);
	}
}
function addCircle(svg: SVGElement, x: number, y: number, r: number, strokecolor: string, fillcolor: string) {
	var rect: SVGElement = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
	rect.setAttribute('x', '' + (x - r));
	rect.setAttribute('y', '' + (y - r));
	rect.setAttribute('width', '' + (r * 2));
	rect.setAttribute('height', '' + (r * 2));
	rect.setAttribute('rx', '' + r);
	rect.setAttribute('ry', '' + r);
	rect.setAttribute("stroke", strokecolor);
	rect.setAttribute("stroke-width", '0');//'1');
	rect.setAttribute("fill", fillcolor);
	svg.append(rect);
}
function addRect(svg: SVGElement, x: number, y: number, w: number, h: number, color: string) {
	var rect: SVGElement = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
	rect.setAttribute('x', '' + x);
	rect.setAttribute('y', '' + y);
	rect.setAttribute('width', '' + w);
	rect.setAttribute('height', '' + h);
	rect.setAttribute("stroke-width", '0');
	rect.setAttribute("fill", color);
	svg.append(rect);
}
function clearSVGgroup(svgpane: Node) {
	while (svgpane.firstChild) {
		svgpane.removeChild(svgpane.firstChild);
	}
}
function init() {

	levelA = (document.getElementById('levelA') as any) as SVGElement;
	linesLevel = (document.getElementById('linesLevel') as any) as SVGElement;
	dataBalls = window[dataName];

	datarows = readParseStat(dataBalls);

}
/*
function dumpStatLeftRed(datarows: BallsRow[]) {
	console.log('dumpStatLeftRed', datarows);
	let counts: number[] = [];
	for (let rr = 0; rr <= rowLen; rr++) {
		counts[rr] = 0;
	}

	for (let rr = 0; rr < datarows.length; rr++) {
		let min = 9999;
		for (let bb = 0; bb < datarows[rr].balls.length; bb++) {
			if (min > datarows[rr].balls[bb]) {
				min = datarows[rr].balls[bb];
			}
		}
		counts[min]++;
	}
	let sm = 0;
	for (let rr = 0; rr <= rowLen; rr++) {
		sm = sm + counts[rr];
		console.log(rr, counts[rr], ('' + (100 * counts[rr] / datarows.length) + '%'), ('' + (100 * sm / datarows.length) + '%'));
	}
	//console.log('mins',sm,counts);
}
*/
function randomizedatarows() {
	for (var ii = 0; ii < datarows.length; ii++) {
		var row = datarows[ii];
		for (var bb = 0; bb < ballsInRow; bb++) {
			row.balls[bb] = Math.floor(Math.random() * rowLen);
		}
	}
}
function clickClearLines() {
	markLines = [];
	drawLines();
}
function clearNonManual() {
	let newarr: { fromX: number, fromY: number, toX: number, toY: number, color: string, manual: boolean }[] = [];
	for (let ii = 0; ii < markLines.length; ii++) {
		if (markLines[ii].manual) {
			newarr.push(markLines[ii]);
		}
	}
	markLines = newarr;


}
function clickFog(vnt: any) {
	let xx = Math.round((vnt.offsetX - 0.5 * cellSize) / cellSize);
	let yy = skipRowsCount + Math.round((vnt.offsetY - 0.5 * cellSize) / cellSize);
	if (markX < 0) {
		let exists: boolean = false;
		for (let i = 0; i < markLines.length; i++) {
			if ((xx == markLines[i].fromX && yy == markLines[i].fromY) || (xx == markLines[i].toX && yy == markLines[i].toY)) {
				markLines.splice(i, 1);
				exists = true;
				break;
			}
		}
		if (!exists) {
			markX = xx;
			markY = yy;
		}
	} else {
		markLines.push({
			fromX: xx, fromY: yy, toX: markX, toY: markY, color: '#ff0000ff', manual: true
		});
		markX = -1;
		markY = -1;
	}
	let mark = (document.getElementById('lineMark') as any) as any;
	mark.setAttribute('width', cellSize * 1.5);
	mark.setAttribute('height', cellSize * 1.5);
	mark.setAttribute('x', cellSize * markX - 0.25 * cellSize);
	mark.setAttribute('y', cellSize * (markY - skipRowsCount) - 0.25 * cellSize);
	drawLines();
}
function drawLines() {


	clearSVGgroup(linesLevel);
	let strokeWidth = cellSize / 0.99;
	for (let i = 0; i < markLines.length; i++) {
		if (markLines[i].light) {
			strokeWidth = 4;
		} else {
			strokeWidth = cellSize / 0.99;
		}
		if (!markLines[i].manual) {
			composeLine(linesLevel
				, markLines[i].fromX * cellSize + 0.5 * cellSize
				, (markLines[i].fromY - skipRowsCount) * cellSize + 0.5 * cellSize
				, markLines[i].toX * cellSize + 0.5 * cellSize
				, (markLines[i].toY - skipRowsCount) * cellSize + 0.5 * cellSize
				, strokeWidth //, cellSize / 0.99
				, markLines[i].color);//'#00ff0066');
		}
	}
	strokeWidth = cellSize / 2.99;
	for (let i = 0; i < markLines.length; i++) {

		if (markLines[i].manual) {
			composeLine(linesLevel
				, markLines[i].fromX * cellSize + 0.5 * cellSize
				, (markLines[i].fromY - skipRowsCount) * cellSize + 0.5 * cellSize
				, markLines[i].toX * cellSize + 0.5 * cellSize
				, (markLines[i].toY - skipRowsCount) * cellSize + 0.5 * cellSize
				, strokeWidth //, cellSize / 0.99
				, markLines[i].color);//'#00ff0066');
		}
	}
}
function drawStat3(svg: SVGElement, rows: BallsRow[]) {
	drawLines();
	addRect(svg, rowLen * cellSize + cellSize / 2, 0, rowLen * cellSize, cellSize, '#eee');
	for (let rowNum = 0; rowNum < rowsVisibleCount; rowNum++) {
		if (rows[rowNum]) {
			addSmallText(svg, 2 * rowLen * cellSize + 2, topShift + (1 + rowNum) * cellSize - 2, rows[rowNum].key);
			for (let colNum = 1; colNum <= rowLen; colNum++) {
				if (ballExists(colNum, rows[rowNum])) {
					let topy = topShift + 0.5 * cellSize + rowNum * cellSize;
					let szz = cellSize / 3 - 0.5;
					let clr = '#ff0000';
					if (rowNum == 0) {
						//topy = topy - 1.5 * cellSize;
						//szz = cellSize / 3 - 0.5
						//clr = '#00ff00ff';
					}
					if (rowNum > 0 || showFirstRow) {
						addCircle(svg
							, colNum * cellSize - 0.5 * cellSize + 0 * rowLen * cellSize
							, topy//topShift + 0.5 * cellSize + rowNum * cellSize
							, szz, clr, clr);
					}
					if (rowNum > 0 || showFirstRow) {
						addCircle(svg
							, colNum * cellSize - 0.5 * cellSize + 1 * rowLen * cellSize
							, topy//topShift + 0.5 * cellSize + rowNum * cellSize
							, szz, clr, clr);
					}
				}
			}
		}
	}

	for (let colNum = 1; colNum <= rowLen; colNum++) {
		if (colNum % 10 == 0) {
			addBigText(svg, colNum * cellSize - cellSize * 0.8, topShift - 2, "" + colNum);
			addBigText(svg, (colNum + rowLen) * cellSize - cellSize * 0.8, topShift - 5, "" + colNum);
		} else {
			addSmallText(svg, colNum * cellSize - cellSize * 0.8, topShift - 2, "" + colNum);
			addSmallText(svg, (colNum + rowLen) * cellSize - cellSize * 0.8, topShift - 5, "" + colNum);
		}
		composeLine(levelA
			, colNum * cellSize - cellSize
			, 0
			, colNum * cellSize - cellSize
			, topShift - cellSize
			, cellSize / 20, '#0000ff66');
		composeLine(levelA
			, colNum * cellSize - cellSize + rowLen * cellSize
			, 0
			, colNum * cellSize - cellSize + rowLen * cellSize
			, topShift - cellSize
			, cellSize / 20, '#0000ff66');
	}
}
function triadExists(ball: number, rowNum: number, dx1: number, dx2: number, rows: BallsRow[]): boolean {
	return ballExists(ball, rows[rowNum]) && ballExists(ball + dx1, rows[rowNum + 1]) && ballExists(ball + dx2, rows[rowNum + 2]);
}
function triadFills(ball: number, rowNum: number, dx1: number, dx2: number, rows: BallsRow[]): boolean {
	return ballExists(ball + dx1, rows[rowNum + 1]) && ballExists(ball + dx2, rows[rowNum + 2]);
}
function calcTriads(rowNum: number, dx1: number, dx2: number, rows: BallsRow[]): number {
	let cnt = 0;
	for (let ii = 0; ii < rowLen; ii++) {
		if (triadExists(ii + 1, rowNum, dx1, dx2, rows)) {
			cnt++;
		}
	}
	return cnt;
}
function calcRowPatterns(rowNum: number, rows: BallsRow[]): number[] {
	let cnts: number[] = [];
	for (let dx1 = 0; dx1 < rowLen; dx1++) {
		for (let dx2 = 0; dx2 < rowLen; dx2++) {
			cnts.push(calcTriads(rowNum, dx1, dx2, rows));
		}
	}
	return cnts;
}
function calculateBallTriadChain(rowNum: number, rows: BallsRow[], counts: number[]): { ball: number, fills: { dx1: number, dx2: number }[], summ: number, logr: number }[] {
	let resu: { ball: number, fills: { dx1: number, dx2: number }[], summ: number, logr: number }[] = [];
	for (let nn = 0; nn < rowLen; nn++) {
		let one: { ball: number, fills: { dx1: number, dx2: number }[], summ: number, logr: number } = { ball: nn + 1, fills: [], summ: 0, logr: 0 };
		resu.push(one);
		for (let dx1 = 0; dx1 < rowLen; dx1++) {
			for (let dx2 = 0; dx2 < rowLen; dx2++) {
				if (triadFills(one.ball, rowNum, dx1, dx2, rows)) {
					one.fills.push({ dx1: dx1, dx2: dx2 });
					let cc = counts[dx1 * rowLen + dx2]
					one.summ = one.summ + cc;
				}
			}
		}
		one.logr = one.summ;
	}
	return resu;
}
function calculateBallFrequency(rowNum: number, rows: BallsRow[]): { ball: number, fills: { dx1: number, dx2: number }[], summ: number, logr: number }[] {
	let resu: { ball: number, fills: { dx1: number, dx2: number }[], summ: number, logr: number }[] = [];
	for (let nn = 0; nn < rowLen; nn++) {
		let one: { ball: number, fills: { dx1: number, dx2: number }[], summ: number, logr: number } = { ball: nn + 1, fills: [], summ: 0, logr: 0 };
		resu.push(one);
		for (var rr = rowNum + 1; rr < rowNum + 1 + calcLen; rr++) {
			if (ballExists(nn + 1, rows[rr])) {
				//one.summ++;
				break;
			}
			one.summ++;
		}
		let cntbl = 1;
		for (var rr = rowNum + 1; rr < rowNum + 1 + 50; rr++) {
			if (ballExists(nn + 1, rows[rr])) {
				cntbl++;
			}
		}

		one.logr = one.summ + 1 / cntbl;

	}

	return resu;
}

function calcEmptyLineDuration(shift: number, ball: number, from: number, rows: BallsRow[]) {
	let row = from;
	let count = 0;
	let balColumn = ball;
	while ((!ballExists(balColumn, rows[row])) && row + 2 < rows.length) {
		count++;
		balColumn = balColumn + shift;
		row++;
	}
	return count;
}
function dumpInfo2(id: string, text: string) {

	var span: HTMLElement = (document.getElementById(id) as any) as HTMLElement;
	span.innerText = text;

}
function countInfo(inrows: BallsRow[]) {
	let diff: number = 7;
	console.log('countInfo', diff, inrows[0]);

	let smm: { ball: number, sm: number, xst: string, sh: number }[] = [];
	for (let ii = 0; ii < rowLen; ii++) {
		let cc = 0;
		for (let shift = -diff; shift <= diff; shift++) {
			cc = cc + calcEmptyLineDuration(shift, ii + 1, 1, inrows);
		}
		let fl = '   ';
		if (ballExists(ii + 1, inrows[0])) {
			fl = ' * ';
		}

		smm.push({ ball: ii + 1, sm: cc, xst: fl, sh: diff });
	}

	for (let kk = 0; kk < smm.length; kk++) {
		let len = Math.round(5 * smm[kk].sm / (diff + diff + 1));
		let fl = '  ';
		if (showFirstRow) {
			if (ballExists(smm[kk].ball, inrows[0])) {
				fl = '* ';
			}
		}
		for (let nn = 0; nn < len; nn++) {
			fl = fl + '-';
		}
		fl = fl + ' ' + len + ':' + smm[kk].ball;
		console.log(fl);
	}

	smm.sort((a, b) => {
		return a.sm - b.sm;
	});
	console.log(smm);

}
function dumpRowFills(inrows: BallsRow[]) {


	if (highLightMode == 1) {
		dumpRowFillsColor(inrows, '#009900cc', 0);

		dumpRowWaitColor(inrows, '#00000033', 0);
	} else {
		dumpRowWaitColor(inrows, '#009900cc', 0);
		dumpRowFillsColor(inrows, '#00000033', 0);
	}



}

function dumpRowWaitColor(rows: BallsRow[], color: string, shiftX: number) {
	let lbl = '';
	//greyStat = [];
	let grey2 = '#33333333';
	let grey1 = '#333333ff';
	let prexmid = -1;
	for (let rr = 0; rr < rowsVisibleCount; rr++) {
		let arr: { ball: number, summ: number }[] = [];
		for (let nn = 0; nn < rowLen; nn++) {
			let one: { ball: number, summ: number } = { ball: nn + 1, summ: 0 };
			arr.push(one);
			for (let shift = -diffWide; shift <= diffWide; shift++) {
				one.summ = one.summ + calcEmptyLineDuration(shift, nn + 1, rr + 1, rows);
			}
		}
		makeWader(arr);
		let mx = 0;
		let min = 98765;
		//console.log(rr,arr);
		for (let bb = 0; bb < rowLen; bb++) {
			if (mx < arr[bb].summ) mx = arr[bb].summ;
			if (min > arr[bb].summ) min = arr[bb].summ;
		}
		let hr = (mx - min) / (topShift / cellSize - 2);
		let prehh = (mx - min - (arr[rowLen - 1].summ - min)) / hr;


		let first = arr.map((x) => x);
		first.sort((aa, bb) => { return bb.summ - aa.summ; });
		if (rr == 0) {
			sortedGrey = [];
			for (let ff = 0; ff < first.length; ff++) {
				sortedGrey[ff] = first[ff].ball;
			}
		}
		let begin = -1;
		let end = -1;
		let begin2 = -1;
		let end2 = -1;
		for (let kk = 0; kk < first.length; kk++) {
			if (ballExists(first[kk].ball, rows[rr])) {
				if (showFirstRow || rr > 0) {
					//lbl = lbl + padLen('[' + first[kk].ball+']',4);
					lbl = lbl + '[' + pad0('' + first[kk].ball, 2) + ']';
					end = kk;
					if (begin == -1) {
						begin = kk;
					}
				} else {
					//lbl = lbl + padLen(' ' + first[kk].ball,4);
					lbl = lbl + ' ' + pad0('' + first[kk].ball, 2) + ' ';
				}
			} else {
				//lbl = lbl +padLen(' ' + first[kk].ball,4);
				lbl = lbl + ' ' + pad0('' + first[kk].ball, 2) + ' ';
			}
		}
		for (let kk = 0; kk < first.length; kk++) {
			if (ballExists(first[kk].ball, rows[rr])) {
				if (showFirstRow || rr > 0) {
					if (kk < end) end2 = kk;
					if (begin2 == -1 && kk > begin) {
						begin2 = kk;
					}
				}
			}
		}
		lbl = padLen('' + padLen('' + begin, 2) + ':' + padLen('' + end, 2) + '(' + padLen('' + (rowLen - end - 1), 2) + '): grey', 20) + lbl;
		if (rr == 0) {

			//console.log(lbl);
			dumpInfo2('statgrey', lbl);
		}

		let yyy = rowsVisibleCount + 22 + 0.66 * rr + skipRowsCount;
		let xxx = 2 * rowLen / 2;

		if (showFirstRow || rr > 0) {

			markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + begin2 / 2, toY: yyy, color: grey2, manual: false });
			markLines.push({ fromX: xxx + end2 / 2, fromY: yyy, toX: xxx + (rowLen - 1) / 2, toY: yyy, color: grey2, manual: false });

			markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + begin / 2, toY: yyy, color: grey1, manual: false });
			markLines.push({ fromX: xxx + end / 2, fromY: yyy, toX: xxx + (rowLen - 1) / 2, toY: yyy, color: grey1, manual: false });

			let xmid = ((xxx + end / 2) + (xxx + begin / 2)) / 2;
			if (prexmid > -1) {
				markLines.push({ fromX: xmid, fromY: yyy, toX: prexmid, toY: yyy - 0.5, color: grey1, manual: false, light: true });
			}
			prexmid = xmid;
		}

	}

}
function makeWader(ballFills: { ball: number, summ: number }[]) {
	if (wideRange) {
		let mx = 0;
		let min = 987654321;
		for (let bb = 0; bb < rowLen; bb++) {
			if (mx < ballFills[bb].summ) { mx = ballFills[bb].summ; }
			if (min > ballFills[bb].summ) { min = ballFills[bb].summ; }
		}
		let middle = (mx - min) / 2 + min;

		let sorted = ballFills.map((x) => x);
		sorted.sort((aa, bb) => { return bb.summ - aa.summ; });
		let center = sorted[Math.round((sorted.length - 1) / 2)].summ - min;

		for (let bb = 0; bb < rowLen; bb++) {
			ballFills[bb].summ = ballFills[bb].summ - center;
			let sig = ballFills[bb].summ > 0 ? 1 : -1;
			ballFills[bb].summ = sig * ballFills[bb].summ * ballFills[bb].summ;
		}

	}
}
function dumpRowFillsColor(rows: BallsRow[], color: string, shiftX: number) {
	let green2 = '#00990033';
	let green1 = '#009900ff';
	let lbl = '';
	//console.log(lbl);
	//greenStat = [];
	let prexmid = -1;
	for (let rr = 0; rr < rowsVisibleCount; rr++) {
		let precounts: number[] = calcRowPatterns(rr + 1, rows);
		let ballFills: { ball: number, fills: { dx1: number, dx2: number }[], summ: number }[] = calculateBallTriadChain(rr, rows, precounts);
		makeWader(ballFills);
		let mx = 0;
		let min = 987654321;
		for (let bb = 0; bb < rowLen; bb++) {
			if (mx < ballFills[bb].summ) { mx = ballFills[bb].summ; }
			if (min > ballFills[bb].summ) { min = ballFills[bb].summ; }
		}
		let hr = (mx - min) / (topShift / cellSize - 2);
		let prehh = (mx - min - (ballFills[rowLen - 1].summ - min)) / hr;
		//console.log(ballFills);

		let first = ballFills.map((x) => x);
		first.sort((aa, bb) => { return bb.summ - aa.summ; });
		if (rr == 0) {
			sortedGreen = [];
			for (let ff = 0; ff < first.length; ff++) {
				sortedGreen[ff] = first[ff].ball;
			}
		}
		let begin = -1;
		let end = -1;
		let begin2 = -1;
		let end2 = -1;
		for (let kk = 0; kk < first.length; kk++) {
			if (ballExists(first[kk].ball, rows[rr])) {
				if (showFirstRow || rr > 0) {
					//lbl = lbl + padLen('[' + first[kk].ball+']',4);
					lbl = lbl + '[' + pad0('' + first[kk].ball, 2) + ']';
					end = kk;
					if (begin == -1) {
						begin = kk;
					}
				} else {
					//lbl = lbl + padLen( ' '+first[kk].ball,4);
					lbl = lbl + ' ' + pad0('' + first[kk].ball, 2) + ' ';
				}
			} else {
				//lbl = lbl +padLen( ' '+first[kk].ball,4);
				lbl = lbl + ' ' + pad0('' + first[kk].ball, 2) + ' ';
			}
		}
		for (let kk = 0; kk < first.length; kk++) {
			if (ballExists(first[kk].ball, rows[rr])) {
				if (showFirstRow || rr > 0) {
					if (kk < end) end2 = kk;
					if (begin2 == -1 && kk > begin) {
						begin2 = kk;
					}
				}
			}
		}
		lbl = padLen('' + padLen('' + begin, 2) + ':' + padLen('' + end, 2) + '(' + padLen('' + (rowLen - end - 1), 2) + '): green', 20) + lbl;
		//console.log(lbl);
		if (rr == 0) {
			dumpInfo2('statgreen', lbl);
		}


		let yyy = rowsVisibleCount + 22 + 0.66 * rr + skipRowsCount;
		let xxx = 1 * rowLen / 2;
		//if (rr % 2) markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + rowLen / 2, toY: yyy, color: '#00000011', manual: false });
		if (showFirstRow || rr > 0) {

			markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + begin2 / 2, toY: yyy, color: green2, manual: false });
			markLines.push({ fromX: xxx + end2 / 2, fromY: yyy, toX: xxx + (rowLen - 1) / 2, toY: yyy, color: green2, manual: false });

			markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + begin / 2, toY: yyy, color: green1, manual: false });
			markLines.push({ fromX: xxx + end / 2, fromY: yyy, toX: xxx + (rowLen - 1) / 2, toY: yyy, color: green1, manual: false });

			let xmid = ((xxx + end / 2) + (xxx + begin / 2)) / 2;
			if (prexmid > -1) {
				markLines.push({ fromX: xmid, fromY: yyy, toX: prexmid, toY: yyy - 0.5, color: green1, manual: false, light: true });
			}
			prexmid = xmid;
		}



	}

}
function dumpTriads(svg: SVGElement, rows: BallsRow[]) {

	let ratioPre = 0.99;//0.99;

	let red1 = '#ff6633ff';
	let red2 = '#ff663366';
	let blue2 = '#3333ff33';
	let blue1 = '#3333ffff';
	let mgnt = '#ff00ffff';

	let blueLeftRight: { left: number, right: number }[] = [];
	let prexmid = -1;
	let prered = -1;
	for (let rr = 0; rr < rowsVisibleCount; rr++) {
		if (rr > rows.length - 6) break;
		let calcs: { ball: number, fills: { dx1: number, dx2: number }[], summ: number, logr: number }[];
		if (highLightMode == 1) {
			calcs = calculateBallFrequency(rr, rows);
		} else {
			let precounts = calcRowPatterns(rr + 1, rows);
			calcs = calculateBallTriadChain(rr, rows, precounts);
		}
		makeWader(calcs);
		let minCnt = 99999;
		let mxCount = 0;
		for (let ii = 0; ii < rowLen; ii++) {
			if (calcs[ii].summ > mxCount) mxCount = calcs[ii].summ;
			if (calcs[ii].summ < minCnt) minCnt = calcs[ii].summ;
		}
		let df = mxCount - minCnt;

		let first = calcs.map((x) => x);
		let lbl = "";
		first.sort((aa, bb) => { return aa.logr - bb.logr; });


		if (rr == 0) {
			sortedBlue = [];
			for (let ff = 0; ff < first.length; ff++) {
				sortedBlue[ff] = first[ff].ball;
			}
		}

		lbl = '';
		let begin1 = -1;
		let end1 = -1;
		let begin2 = -1;
		let end2 = -1;

		for (let kk = 0; kk < first.length; kk++) {

			if (ballExists(first[kk].ball, rows[rr])) {

				if (showFirstRow || rr > 0) {

					lbl = '[' + pad0('' + first[kk].ball, 2) + ']' + lbl;
					end1 = kk;
					if (begin1 == -1) {
						begin1 = kk;
					}
				} else {

					lbl = ' ' + pad0('' + first[kk].ball, 2) + ' ' + lbl;
				}
			} else {

				lbl = ' ' + pad0('' + first[kk].ball, 2) + ' ' + lbl;
			}

		}
		for (let kk = 0; kk < first.length; kk++) {
			if (ballExists(first[kk].ball, rows[rr])) {
				if (showFirstRow || rr > 0) {
					if (kk < end1) {
						end2 = kk;
					}
					if (begin2 == -1 && kk > begin1) {
						begin2 = kk;
					}
				}
			}
		}

		lbl = padLen('' + padLen('' + (rowLen - end1 - 1), 2) + ':' + padLen('' + (rowLen - begin1 - 1), 2) + '(' + padLen('' + begin1, 2) + '): blue ', 20) + lbl;
		if (rr == 0) {

			dumpInfo2('statblue', lbl);

		}
		/*
				if (rr == 1) {
					let leftNum = -1;
					let rightNum = 0;
					for (let kk = 0; kk < first.length; kk++) {
						if (ballExists(first[kk].ball, rows[rr])) {
							rightNum = kk;
							if (leftNum < 0) {
								leftNum = kk;
							}
						}
					}
					let leftStart = rowLen - rightNum;
					let leftBall = first[rightNum].ball;
					let rightEnd = rowLen - leftNum;
					let rightBall = first[leftNum].ball;
					console.log('preblue', leftStart, '>', rightEnd);
				}
		*/
		let yyy = rowsVisibleCount + 22 + 0.66 * rr + skipRowsCount;
		let xxx = 0 * rowLen / 2;

		if (showFirstRow || rr > 0) {
			let x2 = xxx + (rowLen - 1) / 2;

			markLines.push({ fromX: x2, fromY: yyy, toX: x2 - begin2 / 2, toY: yyy, color: blue2, manual: false });
			markLines.push({ fromX: xxx, fromY: yyy, toX: x2 - end2 / 2, toY: yyy, color: blue2, manual: false });


			markLines.push({ fromX: x2, fromY: yyy, toX: x2 - begin1 / 2, toY: yyy, color: blue1, manual: false });
			markLines.push({ fromX: xxx, fromY: yyy, toX: x2 - end1 / 2, toY: yyy, color: blue1, manual: false });


			let xmid = ((x2 - begin1 / 2) + (x2 - end1 / 2)) / 2;
			if (prexmid > -1) {
				markLines.push({ fromX: xmid, fromY: yyy, toX: prexmid, toY: yyy - 0.5, color: blue1, manual: false, light: true });
			}
			prexmid = xmid;

		}
		//console.log(begin1,end);
		blueLeftRight.push({ left: rowLen - end1, right: begin1 });

		if (showFirstRow || rr > 0) {
			begin1 = rowLen + 1;
			end1 = 0;
			let begin2 = rowLen + 1;
			let end2 = 0;
			for (let kk = 0; kk < rows[rr].balls.length; kk++) {
				if (rows[rr].balls[kk] < begin1) begin1 = rows[rr].balls[kk];
				if (rows[rr].balls[kk] > end1) end1 = rows[rr].balls[kk];
			}
			for (let kk = 0; kk < rows[rr].balls.length; kk++) {
				if (rows[rr].balls[kk] < begin2 && rows[rr].balls[kk] > begin1) begin2 = rows[rr].balls[kk];
				if (rows[rr].balls[kk] > end2 && rows[rr].balls[kk] < end1) end2 = rows[rr].balls[kk];
			}
			begin1--;
			end1--;
			begin2--;
			end2--;
			yyy = rowsVisibleCount + 22 + 0.66 * rr + skipRowsCount;
			xxx = 3 * rowLen / 2;

			markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + begin2 / 2, toY: yyy, color: red2, manual: false });
			markLines.push({ fromX: xxx + end2 / 2, fromY: yyy, toX: xxx + (rowLen - 1) / 2, toY: yyy, color: red2, manual: false });
			markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + begin1 / 2, toY: yyy, color: red1, manual: false });
			markLines.push({ fromX: xxx + end1 / 2, fromY: yyy, toX: xxx + (rowLen - 1) / 2, toY: yyy, color: red1, manual: false });

			let xmid = ((xxx + end1 / 2) + (xxx + begin1 / 2)) / 2;
			if (prered > -1) {
				markLines.push({ fromX: xmid, fromY: yyy, toX: prered, toY: yyy - 0.5, color: red1, manual: false, light: true });
			}
			prered = xmid;

		}


		/*
				for (let ii = 0; ii < rowLen; ii++) {
					let idx = ratioPre * (calcs[ii].summ - minCnt) / df;
					let color = 'rgba(0,0,255,' + idx + ')';
					//color='rgba(0,0,255,0.5)';
		
					addRect(svg
						, ii * cellSize - 0 * cellSize + 0 * rowLen * cellSize
						, topShift + 0 * cellSize + rr * cellSize
						, cellSize
						, cellSize //- 0.1
						, color);
					addRect(svg
						, ii * cellSize - 0 * cellSize + 1 * rowLen * cellSize
						, topShift + 0 * cellSize + rr * cellSize
						, cellSize
						, cellSize //- 0.1
						, color);
		
				}
		*/
		if (blueNotGree) {
			paintCellsBlue(ratioPre, calcs, minCnt, svg, df, rr);
		} else {
			paintCellsGreen(svg, rr, rows);
		}
		//paintCellsGreen(ratioPre, calcs, minCnt, svg, df, rr, rows);
	}
	//let szDiff = 6;
	//for (let mmm = 0; mmm < 98 - szDiff; mmm++) {
	/*let onerow = rows[mmm+1];
	var total = 0;
	for (var kkk = 0; kkk < onerow.balls.length; kkk++) {
		total = total + onerow.balls[kkk];
	}
	var avg = total / onerow.balls.length;
	console.log(avg,rows);
	*/
	//let average = rows[0].balls => rows[0].balls.reduce((a, b) => a + b) / rows[0].balls.length;
	//console.log(rows);



	/*
	let blueLeftDiffSumm = 0;
	let blueRighDiffSumm = 0;
	for (let ii = 1; ii < szDiff; ii++) {
		blueLeftDiffSumm = blueLeftDiffSumm + Math.abs(blueLeftRight[mmm + ii].left - blueLeftRight[mmm + ii + 1].left);
		blueRighDiffSumm = blueRighDiffSumm + Math.abs(blueLeftRight[mmm + ii].right - blueLeftRight[mmm + ii + 1].right);
	}
	blueLeftDiffSumm = blueLeftDiffSumm / szDiff;
	blueRighDiffSumm = blueRighDiffSumm / szDiff;
	//var span: HTMLElement = (document.getElementById('statdump') as any) as HTMLElement;
	//span.innerText = '' + szDiff + ": blue diff: " + Math.round(blueLeftDiffSumm) + ' | ' + Math.round(blueRighDiffSumm);
	//console.log(mmm, Math.round(blueLeftDiffSumm), Math.round(blueRighDiffSumm));
	let yyy = rowsVisibleCount + 22 + 0.66 * mmm + skipRowsCount + 0.33;
	let xxx = 0 * rowLen / 2
	let invLeftWidth = blueLeftDiffSumm * blueLeftDiffSumm / 10;
	let invRightWidth = blueRighDiffSumm * blueRighDiffSumm / 10;
	//console.log(mmm, invLeftWidth, invRightWidth);
	markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + invLeftWidth, toY: yyy, color: mgnt, manual: false, light: true });
	markLines.push({ fromX: xxx + rowLen / 2 - invRightWidth, fromY: yyy, toX: xxx + rowLen / 2, toY: yyy, color: mgnt, manual: false, light: true });
	*/
	//	}
}

function paintCellsBlue(ratioPre: number
	, calcs: { ball: number, fills: { dx1: number, dx2: number }[], summ: number, logr: number }[]
	, minCnt: number
	, svg: SVGElement
	, df: number
	, rr: number
) {
	for (let ii = 0; ii < rowLen; ii++) {
		let idx = ratioPre * (calcs[ii].summ - minCnt) / df;
		//let color = 'rgba(0,0,255,' + idx + ')';
		let colorP = Math.floor(255 * (1 - idx));
		let color = 'rgba(' + colorP + ',' + colorP + ',255)';
		//color='rgba(0,0,255,0.5)';

		addRect(svg
			, ii * cellSize - 0 * cellSize + 0 * rowLen * cellSize
			, topShift + 0 * cellSize + rr * cellSize
			, cellSize
			, cellSize //- 0.1
			, color);
		addRect(svg
			, ii * cellSize - 0 * cellSize + 1 * rowLen * cellSize
			, topShift + 0 * cellSize + rr * cellSize
			, cellSize
			, cellSize //- 0.1
			, color);

	}
}
/*
function countBallRay(xx: number, shifts: number[][], rowIdx: number, rows: BallsRow[]): number {
	let cnt = 0;
	for (let yy = 0; yy < shifts.length; yy++) {
		let rowdelta = shifts[yy];
		for (let ii = 0; ii < rowdelta.length; ii++) {
			if (ballExists(xx + 1 + rowdelta[ii], rows[rowIdx + yy + 1])) {
				cnt++;
			}
		}
	}
	if (cnt > 1) {
		return cnt
	} else {
		return 0;
	}
}*/
/*
x... x... x... x... x... x... x... x...
0... 0... 0... .... .... .... .... ....
0... .... .... 0... 0... 0... .... ....
.... 0... .... 0... .... .... 0... 0...
.... .... 0... .... 0... .... .... ....
.... .... .... .... .... 0... .... ....
.... .... .... .... .... .... 0... 0...
*/
function rayPoints(len: number, raydegr: number): number[][] {
	raydegr = raydegr % 360;
	let ray = raydegr - 180;
	if (raydegr > 270) ray = 360 - raydegr;
	let gr = Math.PI / 180;
	//console.log(raydegr, ray)
	let points: number[][] = [];
	let preX = -1;
	let preY = -1;
	for (let st = 1; st <= len; st++) {
		let xx = Math.round(st * Math.cos(ray * gr));
		let yy = Math.round(st * Math.sin(ray * gr));
		if (preX == xx || preY == yy) {
			//
		} else {
			if (yy > 0) {
				preX = xx;
				preY = yy;
				//console.log('x', xx, 'y', yy);
				points.push([xx, yy])
			}
		}
	}
	if (raydegr >= 90 && raydegr <= 270) {
		for (let nn = 0; nn < points.length; nn++) {
			points[nn][0] = -points[nn][0];
		}
	}
	if (raydegr >= 180 && raydegr <= 360) {
		for (let nn = 0; nn < points.length; nn++) {
			points[nn][1] = -points[nn][1];
		}
	}
	return points;
}


function ray2points(xx: number, points: number[][], rowIdx: number, rows: BallsRow[]): number[] {
	let found: number[] = [];
	for (let pp = 0; pp < points.length; pp++) {
		if (ballExists(xx + 1 + points[pp][0], rows[rowIdx - points[pp][1]])) {
			found.push(pp);
		}
	}
	return found;
}
function rayConsistsPoints(ray: number, xx: number, rowIdx: number, rows: BallsRow[]) {
	if (ray2points(xx, rayPoints(4, ray), rowIdx, rows).length > 0) {
		if (ray2points(xx, rayPoints(6, ray), rowIdx, rows).length > 1) {
			if (ray2points(xx, rayPoints(7, ray), rowIdx, rows).length > 2) {
				return true;
			}
		}
	}
	return false;
}
type XY = { px: number, py: number };
function sectorConsistsPointsAt(mindistance: number, maxdistance: number, minray: number, maxray: number, xx: number, rowIdx: number, rows: BallsRow[]): number {
	let gr = Math.PI / 180;
	let cnt = 0;
	//let skipX: number[] = [];
	//let skipY: number[] = [];
	let skippoints: XY[] = []
	for (let distance = mindistance; distance <= maxdistance; distance++) {
		for (let rr = minray; rr <= maxray; rr = rr + 1) {
			let raydegr = rr % 360;
			let ray = raydegr - 180;
			if (raydegr > 270) ray = 360 - raydegr;
			let point: XY = {
				px: Math.round(distance * Math.cos(ray * gr))
				, py: Math.round(distance * Math.sin(ray * gr))
			};
			if (rr >= 90 && rr <= 270) point.px = -point.px;
			if (rr >= 180 && rr <= 360) point.py = -point.py;
			if (skippoints.filter((element, index, array) => { return element.px == point.px && element.py == point.py }).length) {
				//
			} else {
				skippoints.push(point);
				if (ballExists(xx + 1 + point.px, rows[rowIdx - point.py])) {
					cnt++;
				}
			}



			/*let skip = false;
			for (let ss = 0; ss < skipX.length; ss++) {
				if (skipX[ss] == px && skipY[ss] == py) {
					skip = true;
					break;
				}
			}
			if (skip) {
				//
			} else {
				if (py < 0) {
					if (ballExists(xx + 1 + px, rows[rowIdx - py])) {
						skipX.push(px);
						skipY.push(py);
						cnt++;
					}
				}
			}*/
		}
	}
	return cnt;
}
function pointsInRay(start: number, end: number, raydegr: number): XY[] {
	raydegr = raydegr % 360;
	let ray = raydegr - 180;
	if (raydegr > 270) ray = 360 - raydegr;
	let gr = Math.PI / 180;
	let points: XY[] = [];
	for (let st = start; st <= end; st = st + 0.5) {
		let xx = Math.floor(st * Math.cos(ray * gr));
		let yy = Math.floor(st * Math.sin(ray * gr));
		if (yy > 0) {
			if (points.find((xy: XY) => xy.px == xx && xy.py == yy)) {
				//
			} else {
				points.push({ px: xx, py: yy });
			}
		}
	}
	if (raydegr >= 90 && raydegr <= 270) {
		points.forEach((xy: XY) => xy.px = -xy.px);
	}
	if (raydegr >= 180 && raydegr <= 360) {
		points.forEach((xy: XY) => xy.py = -xy.py);
	}
	return points;
}
function rayBallCount(start: number, end: number, raydegr: number, xx: number, rowIdx: number, rows: BallsRow[]): number {
	let points: XY[] = pointsInRay(start, end, raydegr);
	let cnt = 0;
	for (let ii = 0; ii < points.length; ii++) {
		if (ballExists(xx + 1 + points[ii].px, rows[rowIdx - points[ii].py])) {
			cnt++;
		}
	}
	return cnt;
}
//let firstCellColors: { b: number, v: number }[] = [];
//let firstCellColors: number[] = [];
function paintCellsGreen(svg: SVGElement, rowIdx: number, rows: BallsRow[]) {

	let cellColors: { b: number, v: number }[] = [];
	for (let xx = 0; xx < rowLen; xx++) {
		//if (rowIdx == 4 && (xx + 1 == 5 || xx + 1 == 4)) {
		//cellColors[xx] = cellColors[xx] ? cellColors[xx] : 0.0;
		cellColors[xx] = cellColors[xx] ? cellColors[xx] : { b: xx + 1, v: 0 };
		for (let rr = 270 - 60; rr <= 270 + 60; rr = rr + 5) {
			let aa = rayBallCount(1, 2, rr, xx, rowIdx, rows);
			let bb = rayBallCount(2.5, 3.5, rr, xx, rowIdx, rows);
			let cc = rayBallCount(4, 5.5, rr, xx, rowIdx, rows);
			let dd = rayBallCount(6, 7.5, rr, xx, rowIdx, rows);
			if (aa + bb + cc > 3) {
				cellColors[xx].v = cellColors[xx].v + 16;
			} else {
				if (bb + cc + dd > 3) {
					cellColors[xx].v = cellColors[xx].v + 2;
				} else {
					aa = rayBallCount(1, 3, rr, xx, rowIdx, rows);
					bb = rayBallCount(3.5, 5.5, rr, xx, rowIdx, rows);
					cc = rayBallCount(6, 8, rr, xx, rowIdx, rows);
					dd = rayBallCount(8.5, 10.5, rr, xx, rowIdx, rows);
					if (aa + bb + cc > 3) {
						cellColors[xx].v = cellColors[xx].v + 9;
					} else {
						if (bb + cc + dd > 3) {
							cellColors[xx].v = cellColors[xx].v + 1;
						}
					}
				}
			}

		}

	}
	let max = 0;
	for (let xx = 0; xx < rowLen; xx++) {
		if (max < cellColors[xx].v) {
			max = cellColors[xx].v;
		}
	}
	for (let xx = 0; xx < rowLen; xx++) {
		let idx = cellColors[xx].v / max;
		idx = (idx) ? idx : 0;
		if (idx > 1) {
			idx = 1;
		}
		idx = 255 - idx * 255;
		addRect(svg, xx * cellSize - 0 * cellSize + 0 * rowLen * cellSize, topShift + 0 * cellSize + rowIdx * cellSize, cellSize, cellSize
			, 'rgba(' + idx + ',' + idx + ',' + idx + ',1)');
		addRect(svg, xx * cellSize - 0 * cellSize + 1 * rowLen * cellSize, topShift + 0 * cellSize + rowIdx * cellSize, cellSize, cellSize
			, 'rgba(' + idx + ',' + idx + ',' + idx + ',1)');
	}
	if (rowIdx == 0) {
		//console.log('row',rows[rowIdx].balls);
		let txt = 'color index ';
		let zeroCell = 0;
		let zeroBall = 0;
		for (let ii = 0; ii < cellColors.length; ii++) {
			if (ballExists(ii + 1, rows[rowIdx])) {
				txt = txt + ' ' + cellColors[ii].v;
				if (cellColors[ii].v < 2) {
					zeroBall++;
				}
			}
			if (cellColors[ii].v < 2) {
				zeroCell++;
			}
		}
		//console.log('balls',rows[rowIdx].balls,txt,'zero',zeroBall,'/',zeroCell,'=',zeroBall/zeroCell);
		let sorted = cellColors.sort((a, b) => b.v - a.v);
		let firstLimit = 5;
		let firstCount = 0;

		for (let bb = 0; bb < rows[rowIdx].balls.length; bb++) {
			for (let kk = 0; kk < firstLimit; kk++) {
				if (sorted[kk].b == rows[rowIdx].balls[bb]) {
					firstCount++;
				}
			}
		}
		//console.log(''+firstCount+' in first '+firstLimit,'balls',rows[rowIdx].balls,txt,'zero',zeroBall,'/',zeroCell,'=',zeroBall/zeroCell);
		console.log(zeroCell, '*', zeroBall / zeroCell, '=', zeroBall);
		//,sorted.map((it)=>{return ''+it.b+':'+it.v}));
		/*for (let ff = 0; ff < cellColors.length; ff++) {
			firstCellColors[cellColors[ff].b] = firstCellColors[cellColors[ff].b] ? firstCellColors[cellColors[ff].b] : 0;
			firstCellColors[cellColors[ff].b] = firstCellColors[cellColors[ff].b] + cellColors[ff].v;
			cellColors[ff].v=firstCellColors[cellColors[ff].b];
		}
		console.log('naritg', firstCellColors);*/
		//console.log(cellColors,rows[rowIdx].balls);
		//console.log(txt, cellColors.sort((a, b) => b.v - a.v), rows[rowIdx].balls);
		//console.log( txt, cellColors,cellColors.sort((a, b) => b - a),rows[rowIdx].balls);//, rows[rowIdx]);
		//console.log( txt, cellColors,rows[rowIdx].balls);//, rows[rowIdx]);
	}
}


function roundDown(num: number, base: number): number {
	return Math.floor(num / base) * base;
}

function fillCells() {
	clearSVGgroup(levelA);
	let slicedrows: BallsRow[] = sliceRows(datarows, skipRowsCount, skipRowsCount + rowsSliceCount + calcLen);
	dumpTriads(levelA, slicedrows);
	dumpInfo(skipRowsCount);
	let len3 = 0.5 * rowLen * cellSize / 3;
	addRect(levelA, len3, topShift + (1 + rowsVisibleCount) * cellSize, len3, rowsVisibleCount * cellSize, '#eee');
	addRect(levelA, rowLen * cellSize / 2 + len3, topShift + (1 + rowsVisibleCount) * cellSize, len3, rowsVisibleCount * cellSize, '#eee');
	addRect(levelA, rowLen * cellSize + len3, topShift + (1 + rowsVisibleCount) * cellSize, len3, rowsVisibleCount * cellSize, '#eee');
	addRect(levelA, 3 * rowLen * cellSize / 2 + len3, topShift + (1 + rowsVisibleCount) * cellSize, len3, rowsVisibleCount * cellSize, '#eee');
	drawStat3(levelA, slicedrows);

	var msgp: HTMLElement = (document.getElementById('stepsize') as any) as HTMLElement;
	msgp.innerText = '' + reduceRatio;

	msgp = (document.getElementById('calcWide') as any) as HTMLElement;
	msgp.innerText = '' + diffWide;

}
function clickToggleMode() {
	blueNotGree = !blueNotGree;
	addTails();
}
function clickHop() {
	skipRowsCount = Math.round(Math.random() * (datarows.length - reduceRatio * rowsVisibleCount));
	addTails();
}
function toggleFirst() {
	showFirstRow = !showFirstRow;

	addTails();
}
function toggleWide() {
	wideRange = !wideRange;

	addTails();
}

function clickGoSkip(nn: number) {
	if (skipRowsCount + nn * reduceRatio >= 0) {
		if (skipRowsCount + nn * reduceRatio < datarows.length - rowsVisibleCount * reduceRatio) {
			skipRowsCount = skipRowsCount + nn * reduceRatio;
			for (let i = 0; i < markLines.length; i++) {
				markLines[i].fromY = markLines[i].fromY + nn * (reduceRatio - 1);
				markLines[i].toY = markLines[i].toY + nn * (reduceRatio - 1);
			}
			addTails();
		}
	}
}
function toggleRatioPre() {
	if (highLightMode == 0) {
		highLightMode = 1;
	} else {
		highLightMode = 0;
	}
	addTails();
}
function moreReduceRatio() {
	reduceRatio = reduceRatio + 1;
	addTails();
}
function lessReduceRatio() {
	reduceRatio = reduceRatio - 1;
	if (reduceRatio < 1) reduceRatio = 1;
	addTails();
}
function moreCalcLen() {
	calcLen = calcLen + 1;
	addTails();
}
function lessCalcLen() {
	calcLen = calcLen - 1;
	if (calcLen < 3) calcLen = 3;
	addTails();
}


function moreWide() {
	diffWide = diffWide + 1;
	addTails();
}
function lessWide() {
	diffWide = diffWide - 1;
	if (diffWide < 0) diffWide = 0;
	addTails();
}

function sobstvennoe(balls: number[]): number {
	let pre: number[] = balls;
	let nxt: number[] = [];
	while (1 == 1) {
		nxt = [];
		for (let bb = 1; bb < pre.length; bb++) {
			nxt.push(Math.abs(pre[bb - 1] - pre[bb]));
		}
		if (nxt.length < 2) break;
		pre = [];
		for (let bb = 0; bb < nxt.length; bb++) {
			pre[bb] = nxt[bb];
		}

	}
	let r0 = nxt[0];
	if (r0 < 2) r0 = -(pre[1] + pre[0]);
	return r0;
}
function padLen(txt: string, sz: number) {
	let len = txt.length;
	let add = 0;
	if (len < sz) {
		add = sz - len;
	}
	let rez = txt;
	for (let ii = 0; ii < add; ii++) {
		rez = rez + ' ';
	}
	//console.log(rez,add);
	return rez;
}
function pad0(txt: string, sz: number) {
	let len = txt.length;
	let add = 0;
	if (len < sz) {
		add = sz - len;
	}
	let rez = '';
	for (let ii = 0; ii < add; ii++) {
		rez = rez + '0';
	}
	rez = rez + txt;
	return rez;
}
function resetNumbs() {
	let lbl = ' ';
	for (let ii = 0; ii < rowLen; ii++) {
		lbl = lbl + pad0('' + (1 + ii), 2);
		lbl = lbl + '  ';
	}
	dumpInfo2('statnums', padLen('', 20) + lbl);
}
function addTails() {
	clearNonManual();
	let slicedrows: BallsRow[] = sliceRows(datarows, skipRowsCount, skipRowsCount + rowsSliceCount * 2);
	lastfirst = slicedrows[0];
	dumpRowFills(slicedrows);

	fillCells();
	/*
		mindata = [];
		mxdata = [];
	
		for (let ii = 0; ii < rowLen; ii++) {
			let blue = rowLen - sortedBlue.indexOf(ii + 1) - 1;
			let green = sortedGreen.indexOf(ii + 1);
			let black = sortedGrey.indexOf(ii + 1);
			let blueGreenDiff = Math.abs(blue - green);
			let greenBlackDiff = Math.abs(green - black);
			let blackBlueDiff = Math.abs(black - blue);
			let mx = Math.max(blueGreenDiff, greenBlackDiff, blackBlueDiff);
			mxdata.push({ ball: ii + 1, mx: mx });
			let min = Math.min(blueGreenDiff, greenBlackDiff, blackBlueDiff);
			mindata.push({ ball: ii + 1, min: min, diff: 0 });
			if (ballExists(mindata[mindata.length - 1].ball, slicedrows[0])) {
				mindata[mindata.length - 1].exists = true;
			}
		}
		let lbl = '';
		mxdata.sort((a: { ball: number, mx: number }, b: { ball: number, mx: number }) => {
			return a.mx - b.mx;
		});
		let begin = -1;
		let end = -1;
		for (let kk = 0; kk < mxdata.length; kk++) {
			if (ballExists(mxdata[kk].ball, slicedrows[0])) {
				if (showFirstRow) {
	
					lbl = lbl + '[' + pad0('' + mxdata[kk].ball, 2) + ']';
					end = kk;
					if (begin == -1) {
						begin = kk;
					}
				} else {
	
					lbl = lbl + ' ' + pad0('' + mxdata[kk].ball, 2) + ' ';
				}
			} else {
	
				lbl = lbl + ' ' + pad0('' + mxdata[kk].ball, 2) + ' ';
			}
		}
		dumpInfo2('statpurple', padLen('' + padLen('' + (0 + begin), 2) + ':' + padLen('' + end, 2) + '(' + padLen('' + (rowLen - end - 1), 2) + '): mx:', 20) + lbl);
	
		lbl = '';
		//let modidata=mindata.slice();
		mindata.sort((a: { ball: number, min: number }, b: { ball: number, min: number }) => {
			return a.min - b.min;
		});
		mincopy = mindata.slice();;
		begin = -1;
		end = -1;
		for (let kk = 0; kk < mindata.length; kk++) {
			if (ballExists(mindata[kk].ball, slicedrows[0])) {
				if (showFirstRow) {
	
					lbl = lbl + '[' + pad0('' + mindata[kk].ball, 2) + ']';
					end = kk;
					if (begin == -1) {
						begin = kk;
					}
				} else {
	
					lbl = lbl + ' ' + pad0('' + mindata[kk].ball, 2) + ' ';
				}
			} else {
	
				lbl = lbl + ' ' + pad0('' + mindata[kk].ball, 2) + ' ';
			}
		}
	
		dumpInfo2('statred', padLen('' + padLen('' + (0 + begin), 2) + ':' + padLen('' + end, 2) + '(' + padLen('' + (rowLen - end - 1), 2) + '): min:', 20) + lbl);
	
	
		let minDist = 99;
		let summDist = 0;
		let maxDist = -1;
		let purpleiff = padLen('', 21);
		for (let kk = 0; kk < mxdata.length; kk++) {
			let dist = 0;
			for (let xx = 0; xx < mindata.length; xx++) {
	
				if (mindata[xx].ball == mxdata[kk].ball) {
					dist = xx - kk;
					break;
				}
			}
			purpleiff = purpleiff + padLen((dist > 0 ? '+' : '') + dist, 4);
			summDist = summDist + Math.abs(dist);
			if (minDist > Math.abs(dist)) minDist = Math.abs(dist);
			if (maxDist < Math.abs(dist)) maxDist = Math.abs(dist);
		}
		let avgDist = Math.round(summDist / mindata.length);
	
		let rediff = padLen('' + minDist + '/' + avgDist + '/' + maxDist, 21);
		for (let kk = 0; kk < mindata.length; kk++) {
			let dist = 0;
			for (let xx = 0; xx < mxdata.length; xx++) {
	
				if (mxdata[xx].ball == mindata[kk].ball) {
					dist = xx - kk;
					break;
				}
			}
			rediff = rediff + padLen((dist > 0 ? '+' : '') + dist, 4);
			mindata[kk].diff = dist;
		}
		var span: HTMLElement = (document.getElementById('infopurple') as any) as HTMLElement;
		span.innerText = purpleiff;
		span = (document.getElementById('infored') as any) as HTMLElement;
		span.innerText = rediff;
	
		mindata.sort((a: { diff: number }, b: { diff: number }) => {
	
			return Math.abs(a.diff) - Math.abs(b.diff);
		});
	*/
	resetNumbs();

	//testTest2();
	//testAbsDiff(skipRowsCount);
	//dumpDiffStat();

}

init();
addTails();

function test2211() {
	let leftFirst: number[] = [];
	for (let ii = 1; ii < datarows.length - 100; ii++) {
		let lft = datarows[ii].balls[0];
		leftFirst[lft] = leftFirst[lft] ? leftFirst[lft] : 0;
		leftFirst[lft]++;
	}
	//console.log('leftFirst', leftFirst);
	for (let ii = 0; ii < leftFirst.length; ii++) {
		leftFirst[ii] = leftFirst[ii] ? leftFirst[ii] : 0;
	}
	for (let ii = 0; ii < leftFirst.length; ii++) {
		let lessEq = 0;
		for (let kk = 0; kk <= ii; kk++) {
			lessEq = lessEq + leftFirst[kk];
		}
		let mr=0;
		for(let kk=ii+1;kk<leftFirst.length;kk++){
			mr = mr + leftFirst[kk];
		}
		console.log(ii,lessEq,mr);
	}
}
test2211();