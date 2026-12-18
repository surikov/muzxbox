//tsc testCalc.ts --lib es2015,dom
var skipRowsCount = 0;
var levelA;
var linesLevel;
var dataBalls;
var datarows;
var showFirstRow = true;
var sversion = 'v1.143 ' + dataName + ': ' + ballsInRow + '/' + rowLen;
var markX = -1;
var markY = -1;
var cellSize = 12;
//let topShift = cellSize * 21;
var topShift = cellSize * 5;
var rowsVisibleCount = 101;
var rowsAvgCount = 5;
var rowsSliceCount = rowsVisibleCount + rowsAvgCount;
var reduceRatio = 1;
var highLightMode = 1;
var calcLen = 32;
var diffWide = 5;
var blueNotGree = true;
var lastfirst;
var wideRange = false;
var mxdata = [];
var mindata = [];
var mincopy = [];
var sortedBlue = [];
var sortedGreen = [];
var sortedGrey = [];
var markLines = []; //{ fromX: 5, fromY: 6, toX: 33, toY: 22 }];
function dumpInfo(r) {
    var msgp = document.getElementById('msgp');
    msgp.innerText = sversion + ': ' + r;
}
function sliceRows(rows, firstRowNum, lastRowNum) {
    var sliced = [];
    var nn = firstRowNum;
    for (var i = firstRowNum; i <= lastRowNum; i++) {
        sliced.push(rows[nn]);
        nn = nn + reduceRatio;
    }
    return sliced;
}
function readParseStat(dataBalls) {
    var dlmtr = '  ';
    var rows = [{
            balls: [],
            key: 'next'
        }];
    for (var i_1 = 0; i_1 < ballsInRow; i_1++) {
        rows[0].balls.push(0);
    }
    for (var i = 0; i < dataBalls.length; i++) {
        var txt = dataBalls[i].trim();
        var arr = txt.split(dlmtr);
        if (arr.length > ballsInRow - 1) {
            var row = {
                balls: [],
                key: ''
            };
            for (var k = 0; k < ballsInRow; k++) {
                var ballnum = 1 * arr[k];
                row.balls.push(ballnum);
            }
            row.balls.sort(function (a, b) { return a - b; });
            row.key = dataBalls[i - 1].trim();
            row.key = row.key.replace(':00', ':00 #');
            row.key = row.key.replace(':30', ':30 #');
            rows.push(row);
        }
    }
    return rows;
}
function ballExists(ball, row) {
    if (row) {
        while (ball < 1)
            ball = ball + rowLen;
        while (ball > rowLen)
            ball = ball - rowLen;
        for (var i = 0; i < row.balls.length; i++) {
            if (row.balls[i] == ball) {
                return true;
            }
        }
    }
    return false;
}
function addSmallText(svg, x, y, txt) {
    var svgNS = "http://www.w3.org/2000/svg";
    var nd = document.createTextNode(txt);
    var tx = document.createElementNS(svgNS, 'text');
    tx.setAttributeNS(null, "x", '' + x);
    tx.setAttributeNS(null, "y", '' + y);
    tx.setAttributeNS(null, "font-size", "9");
    tx.setAttribute("fill", '#000000');
    svg.append(tx);
    tx.appendChild(nd);
}
function addBigText(svg, x, y, txt) {
    var svgNS = "http://www.w3.org/2000/svg";
    var nd = document.createTextNode(txt);
    var tx = document.createElementNS(svgNS, 'text');
    tx.setAttributeNS(null, "x", '' + x);
    tx.setAttributeNS(null, "y", '' + y);
    tx.setAttributeNS(null, "font-size", "12");
    tx.setAttribute("fill", '#000000');
    svg.append(tx);
    tx.appendChild(nd);
}
function addColoredText(svg, x, y, txt, color) {
    var svgNS = "http://www.w3.org/2000/svg";
    var nd = document.createTextNode(txt);
    var tx = document.createElementNS(svgNS, 'text');
    tx.setAttributeNS(null, "x", '' + x);
    tx.setAttributeNS(null, "y", '' + y);
    tx.setAttributeNS(null, "font-size", "11");
    tx.setAttribute("fill", color);
    svg.append(tx);
    tx.appendChild(nd);
}
function addLine(svg, x1, y1, x2, y2, strokeWidth, color) {
    var newLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    newLine.setAttribute('x1', '' + x1);
    newLine.setAttribute('y1', '' + y1);
    newLine.setAttribute('x2', '' + x2);
    newLine.setAttribute('y2', '' + y2);
    newLine.setAttribute("stroke", color);
    newLine.setAttribute("stroke-width", '' + strokeWidth);
    newLine.setAttribute("stroke-linecap", 'round');
    svg.append(newLine);
}
function composeLine(svg, x1, y1, x2, y2, strokeWidth, color) {
    if (isNaN(x1) || isNaN(x2) || isNaN(y1) || isNaN(y2)) {
        console.log('wrong composeLine', x1, x2, y1, y2);
    }
    else {
        addLine(svg, x1, y1, x2, y2, strokeWidth / 2, color);
    }
}
function addCircle(svg, x, y, r, strokecolor, fillcolor) {
    var rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', '' + (x - r));
    rect.setAttribute('y', '' + (y - r));
    rect.setAttribute('width', '' + (r * 2));
    rect.setAttribute('height', '' + (r * 2));
    rect.setAttribute('rx', '' + r);
    rect.setAttribute('ry', '' + r);
    rect.setAttribute("stroke", strokecolor);
    rect.setAttribute("stroke-width", '0'); //'1');
    rect.setAttribute("fill", fillcolor);
    svg.append(rect);
}
function addRect(svg, x, y, w, h, color) {
    var rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', '' + x);
    rect.setAttribute('y', '' + y);
    rect.setAttribute('width', '' + w);
    rect.setAttribute('height', '' + h);
    rect.setAttribute("stroke-width", '0');
    rect.setAttribute("fill", color);
    svg.append(rect);
}
function clearSVGgroup(svgpane) {
    while (svgpane.firstChild) {
        svgpane.removeChild(svgpane.firstChild);
    }
}
function init() {
    levelA = document.getElementById('levelA');
    linesLevel = document.getElementById('linesLevel');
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
    var newarr = [];
    for (var ii = 0; ii < markLines.length; ii++) {
        if (markLines[ii].manual) {
            newarr.push(markLines[ii]);
        }
    }
    markLines = newarr;
}
function clickFog(vnt) {
    var xx = Math.round((vnt.offsetX - 0.5 * cellSize) / cellSize);
    var yy = skipRowsCount + Math.round((vnt.offsetY - 0.5 * cellSize) / cellSize);
    if (markX < 0) {
        var exists = false;
        for (var i = 0; i < markLines.length; i++) {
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
    }
    else {
        markLines.push({
            fromX: xx, fromY: yy, toX: markX, toY: markY, color: '#ff0000ff', manual: true
        });
        markX = -1;
        markY = -1;
    }
    var mark = document.getElementById('lineMark');
    mark.setAttribute('width', cellSize * 1.5);
    mark.setAttribute('height', cellSize * 1.5);
    mark.setAttribute('x', cellSize * markX - 0.25 * cellSize);
    mark.setAttribute('y', cellSize * (markY - skipRowsCount) - 0.25 * cellSize);
    drawLines();
}
function drawLines() {
    clearSVGgroup(linesLevel);
    var strokeWidth = cellSize / 0.99;
    for (var i = 0; i < markLines.length; i++) {
        if (markLines[i].light) {
            strokeWidth = 4;
        }
        else {
            strokeWidth = cellSize / 0.99;
        }
        if (!markLines[i].manual) {
            composeLine(linesLevel, markLines[i].fromX * cellSize + 0.5 * cellSize, (markLines[i].fromY - skipRowsCount) * cellSize + 0.5 * cellSize, markLines[i].toX * cellSize + 0.5 * cellSize, (markLines[i].toY - skipRowsCount) * cellSize + 0.5 * cellSize, strokeWidth //, cellSize / 0.99
            , markLines[i].color); //'#00ff0066');
        }
    }
    strokeWidth = cellSize / 2.99;
    for (var i = 0; i < markLines.length; i++) {
        if (markLines[i].manual) {
            composeLine(linesLevel, markLines[i].fromX * cellSize + 0.5 * cellSize, (markLines[i].fromY - skipRowsCount) * cellSize + 0.5 * cellSize, markLines[i].toX * cellSize + 0.5 * cellSize, (markLines[i].toY - skipRowsCount) * cellSize + 0.5 * cellSize, strokeWidth //, cellSize / 0.99
            , markLines[i].color); //'#00ff0066');
        }
    }
}
function drawStat3(svg, rows) {
    drawLines();
    addRect(svg, rowLen * cellSize + cellSize / 2, 0, rowLen * cellSize, cellSize, '#eee');
    for (var rowNum = 0; rowNum < rowsVisibleCount; rowNum++) {
        if (rows[rowNum]) {
            addSmallText(svg, 2 * rowLen * cellSize + 2, topShift + (1 + rowNum) * cellSize - 2, rows[rowNum].key);
            for (var colNum = 1; colNum <= rowLen; colNum++) {
                if (ballExists(colNum, rows[rowNum])) {
                    var topy = topShift + 0.5 * cellSize + rowNum * cellSize;
                    var szz = cellSize / 3 - 0.5;
                    var clr = '#ff0000';
                    if (rowNum == 0) {
                        //topy = topy - 1.5 * cellSize;
                        //szz = cellSize / 3 - 0.5
                        //clr = '#00ff00ff';
                    }
                    if (rowNum > 0 || showFirstRow) {
                        addCircle(svg, colNum * cellSize - 0.5 * cellSize + 0 * rowLen * cellSize, topy //topShift + 0.5 * cellSize + rowNum * cellSize
                        , szz, clr, clr);
                    }
                    if (rowNum > 0 || showFirstRow) {
                        addCircle(svg, colNum * cellSize - 0.5 * cellSize + 1 * rowLen * cellSize, topy //topShift + 0.5 * cellSize + rowNum * cellSize
                        , szz, clr, clr);
                    }
                }
            }
        }
    }
    for (var colNum = 1; colNum <= rowLen; colNum++) {
        if (colNum % 10 == 0) {
            addBigText(svg, colNum * cellSize - cellSize * 0.8, topShift - 2, "" + colNum);
            addBigText(svg, (colNum + rowLen) * cellSize - cellSize * 0.8, topShift - 5, "" + colNum);
        }
        else {
            addSmallText(svg, colNum * cellSize - cellSize * 0.8, topShift - 2, "" + colNum);
            addSmallText(svg, (colNum + rowLen) * cellSize - cellSize * 0.8, topShift - 5, "" + colNum);
        }
        composeLine(levelA, colNum * cellSize - cellSize, 0, colNum * cellSize - cellSize, topShift - cellSize, cellSize / 20, '#0000ff66');
        composeLine(levelA, colNum * cellSize - cellSize + rowLen * cellSize, 0, colNum * cellSize - cellSize + rowLen * cellSize, topShift - cellSize, cellSize / 20, '#0000ff66');
    }
}
function triadExists(ball, rowNum, dx1, dx2, rows) {
    return ballExists(ball, rows[rowNum]) && ballExists(ball + dx1, rows[rowNum + 1]) && ballExists(ball + dx2, rows[rowNum + 2]);
}
function triadFills(ball, rowNum, dx1, dx2, rows) {
    return ballExists(ball + dx1, rows[rowNum + 1]) && ballExists(ball + dx2, rows[rowNum + 2]);
}
function calcTriads(rowNum, dx1, dx2, rows) {
    var cnt = 0;
    for (var ii = 0; ii < rowLen; ii++) {
        if (triadExists(ii + 1, rowNum, dx1, dx2, rows)) {
            cnt++;
        }
    }
    return cnt;
}
function calcRowPatterns(rowNum, rows) {
    var cnts = [];
    for (var dx1 = 0; dx1 < rowLen; dx1++) {
        for (var dx2 = 0; dx2 < rowLen; dx2++) {
            cnts.push(calcTriads(rowNum, dx1, dx2, rows));
        }
    }
    return cnts;
}
function calculateBallTriadChain(rowNum, rows, counts) {
    var resu = [];
    for (var nn = 0; nn < rowLen; nn++) {
        var one = { ball: nn + 1, fills: [], summ: 0, logr: 0 };
        resu.push(one);
        for (var dx1 = 0; dx1 < rowLen; dx1++) {
            for (var dx2 = 0; dx2 < rowLen; dx2++) {
                if (triadFills(one.ball, rowNum, dx1, dx2, rows)) {
                    one.fills.push({ dx1: dx1, dx2: dx2 });
                    var cc = counts[dx1 * rowLen + dx2];
                    one.summ = one.summ + cc;
                }
            }
        }
        one.logr = one.summ;
    }
    return resu;
}
function calculateBallFrequency(rowNum, rows) {
    var resu = [];
    for (var nn = 0; nn < rowLen; nn++) {
        var one = { ball: nn + 1, fills: [], summ: 0, logr: 0 };
        resu.push(one);
        for (var rr = rowNum + 1; rr < rowNum + 1 + calcLen; rr++) {
            if (ballExists(nn + 1, rows[rr])) {
                //one.summ++;
                break;
            }
            one.summ++;
        }
        var cntbl = 1;
        for (var rr = rowNum + 1; rr < rowNum + 1 + 50; rr++) {
            if (ballExists(nn + 1, rows[rr])) {
                cntbl++;
            }
        }
        one.logr = one.summ + 1 / cntbl;
    }
    return resu;
}
function calcEmptyLineDuration(shift, ball, from, rows) {
    var row = from;
    var count = 0;
    var balColumn = ball;
    while ((!ballExists(balColumn, rows[row])) && row + 2 < rows.length) {
        count++;
        balColumn = balColumn + shift;
        row++;
    }
    return count;
}
function dumpInfo2(id, text) {
    var span = document.getElementById(id);
    span.innerText = text;
}
function countInfo(inrows) {
    var diff = 7;
    console.log('countInfo', diff, inrows[0]);
    var smm = [];
    for (var ii = 0; ii < rowLen; ii++) {
        var cc = 0;
        for (var shift = -diff; shift <= diff; shift++) {
            cc = cc + calcEmptyLineDuration(shift, ii + 1, 1, inrows);
        }
        var fl = '   ';
        if (ballExists(ii + 1, inrows[0])) {
            fl = ' * ';
        }
        smm.push({ ball: ii + 1, sm: cc, xst: fl, sh: diff });
    }
    for (var kk = 0; kk < smm.length; kk++) {
        var len = Math.round(5 * smm[kk].sm / (diff + diff + 1));
        var fl = '  ';
        if (showFirstRow) {
            if (ballExists(smm[kk].ball, inrows[0])) {
                fl = '* ';
            }
        }
        for (var nn = 0; nn < len; nn++) {
            fl = fl + '-';
        }
        fl = fl + ' ' + len + ':' + smm[kk].ball;
        console.log(fl);
    }
    smm.sort(function (a, b) {
        return a.sm - b.sm;
    });
    console.log(smm);
}
function dumpRowFills(inrows) {
    if (highLightMode == 1) {
        dumpRowFillsColor(inrows, '#009900cc', 0);
        dumpRowWaitColor(inrows, '#00000033', 0);
    }
    else {
        dumpRowWaitColor(inrows, '#009900cc', 0);
        dumpRowFillsColor(inrows, '#00000033', 0);
    }
}
function dumpRowWaitColor(rows, color, shiftX) {
    var lbl = '';
    //greyStat = [];
    var grey2 = '#33333333';
    var grey = '#333333ff';
    for (var rr = 0; rr < rowsVisibleCount; rr++) {
        var arr = [];
        for (var nn = 0; nn < rowLen; nn++) {
            var one = { ball: nn + 1, summ: 0 };
            arr.push(one);
            for (var shift = -diffWide; shift <= diffWide; shift++) {
                one.summ = one.summ + calcEmptyLineDuration(shift, nn + 1, rr + 1, rows);
            }
        }
        makeWader(arr);
        var mx = 0;
        var min = 98765;
        //console.log(rr,arr);
        for (var bb = 0; bb < rowLen; bb++) {
            if (mx < arr[bb].summ)
                mx = arr[bb].summ;
            if (min > arr[bb].summ)
                min = arr[bb].summ;
        }
        var hr = (mx - min) / (topShift / cellSize - 2);
        var prehh = (mx - min - (arr[rowLen - 1].summ - min)) / hr;
        var first = arr.map(function (x) { return x; });
        first.sort(function (aa, bb) { return bb.summ - aa.summ; });
        if (rr == 0) {
            sortedGrey = [];
            for (var ff = 0; ff < first.length; ff++) {
                sortedGrey[ff] = first[ff].ball;
            }
        }
        var begin = -1;
        var end = -1;
        var begin2 = -1;
        var end2 = -1;
        for (var kk = 0; kk < first.length; kk++) {
            if (ballExists(first[kk].ball, rows[rr])) {
                if (showFirstRow || rr > 0) {
                    //lbl = lbl + padLen('[' + first[kk].ball+']',4);
                    lbl = lbl + '[' + pad0('' + first[kk].ball, 2) + ']';
                    end = kk;
                    if (begin == -1) {
                        begin = kk;
                    }
                }
                else {
                    //lbl = lbl + padLen(' ' + first[kk].ball,4);
                    lbl = lbl + ' ' + pad0('' + first[kk].ball, 2) + ' ';
                }
            }
            else {
                //lbl = lbl +padLen(' ' + first[kk].ball,4);
                lbl = lbl + ' ' + pad0('' + first[kk].ball, 2) + ' ';
            }
        }
        for (var kk = 0; kk < first.length; kk++) {
            if (ballExists(first[kk].ball, rows[rr])) {
                if (showFirstRow || rr > 0) {
                    if (kk < end)
                        end2 = kk;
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
        var yyy = rowsVisibleCount + 22 + 0.66 * rr + skipRowsCount;
        var xxx = 2 * rowLen / 2;
        if (showFirstRow || rr > 0) {
            markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + begin2 / 2, toY: yyy, color: grey2, manual: false });
            markLines.push({ fromX: xxx + end2 / 2, fromY: yyy, toX: xxx + (rowLen - 1) / 2, toY: yyy, color: grey2, manual: false });
            markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + begin / 2, toY: yyy, color: grey, manual: false });
            markLines.push({ fromX: xxx + end / 2, fromY: yyy, toX: xxx + (rowLen - 1) / 2, toY: yyy, color: grey, manual: false });
        }
    }
}
function makeWader(ballFills) {
    if (wideRange) {
        var mx = 0;
        var min = 987654321;
        for (var bb = 0; bb < rowLen; bb++) {
            if (mx < ballFills[bb].summ) {
                mx = ballFills[bb].summ;
            }
            if (min > ballFills[bb].summ) {
                min = ballFills[bb].summ;
            }
        }
        var middle = (mx - min) / 2 + min;
        var sorted = ballFills.map(function (x) { return x; });
        sorted.sort(function (aa, bb) { return bb.summ - aa.summ; });
        var center = sorted[Math.round((sorted.length - 1) / 2)].summ - min;
        for (var bb = 0; bb < rowLen; bb++) {
            ballFills[bb].summ = ballFills[bb].summ - center;
            var sig = ballFills[bb].summ > 0 ? 1 : -1;
            ballFills[bb].summ = sig * ballFills[bb].summ * ballFills[bb].summ;
        }
    }
}
function dumpRowFillsColor(rows, color, shiftX) {
    var green2 = '#00990033';
    var green = '#009900ff';
    var lbl = '';
    //console.log(lbl);
    //greenStat = [];
    for (var rr = 0; rr < rowsVisibleCount; rr++) {
        var precounts = calcRowPatterns(rr + 1, rows);
        var ballFills = calculateBallTriadChain(rr, rows, precounts);
        makeWader(ballFills);
        var mx = 0;
        var min = 987654321;
        for (var bb = 0; bb < rowLen; bb++) {
            if (mx < ballFills[bb].summ) {
                mx = ballFills[bb].summ;
            }
            if (min > ballFills[bb].summ) {
                min = ballFills[bb].summ;
            }
        }
        var hr = (mx - min) / (topShift / cellSize - 2);
        var prehh = (mx - min - (ballFills[rowLen - 1].summ - min)) / hr;
        //console.log(ballFills);
        var first = ballFills.map(function (x) { return x; });
        first.sort(function (aa, bb) { return bb.summ - aa.summ; });
        if (rr == 0) {
            sortedGreen = [];
            for (var ff = 0; ff < first.length; ff++) {
                sortedGreen[ff] = first[ff].ball;
            }
        }
        var begin = -1;
        var end = -1;
        var begin2 = -1;
        var end2 = -1;
        for (var kk = 0; kk < first.length; kk++) {
            if (ballExists(first[kk].ball, rows[rr])) {
                if (showFirstRow || rr > 0) {
                    //lbl = lbl + padLen('[' + first[kk].ball+']',4);
                    lbl = lbl + '[' + pad0('' + first[kk].ball, 2) + ']';
                    end = kk;
                    if (begin == -1) {
                        begin = kk;
                    }
                }
                else {
                    //lbl = lbl + padLen( ' '+first[kk].ball,4);
                    lbl = lbl + ' ' + pad0('' + first[kk].ball, 2) + ' ';
                }
            }
            else {
                //lbl = lbl +padLen( ' '+first[kk].ball,4);
                lbl = lbl + ' ' + pad0('' + first[kk].ball, 2) + ' ';
            }
        }
        for (var kk = 0; kk < first.length; kk++) {
            if (ballExists(first[kk].ball, rows[rr])) {
                if (showFirstRow || rr > 0) {
                    if (kk < end)
                        end2 = kk;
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
        var yyy = rowsVisibleCount + 22 + 0.66 * rr + skipRowsCount;
        var xxx = 1 * rowLen / 2;
        //if (rr % 2) markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + rowLen / 2, toY: yyy, color: '#00000011', manual: false });
        if (showFirstRow || rr > 0) {
            markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + begin2 / 2, toY: yyy, color: green2, manual: false });
            markLines.push({ fromX: xxx + end2 / 2, fromY: yyy, toX: xxx + (rowLen - 1) / 2, toY: yyy, color: green2, manual: false });
            markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + begin / 2, toY: yyy, color: green, manual: false });
            markLines.push({ fromX: xxx + end / 2, fromY: yyy, toX: xxx + (rowLen - 1) / 2, toY: yyy, color: green, manual: false });
        }
    }
}
function dumpTriads(svg, rows) {
    var ratioPre = 0.99; //0.99;
    var red = '#ff6633ff';
    var red2 = '#ff663366';
    var blue2 = '#3333ff33';
    var blue = '#3333ffff';
    var mgnt = '#ff00ffff';
    var blueLeftRight = [];
    for (var rr = 0; rr < rowsVisibleCount; rr++) {
        if (rr > rows.length - 6)
            break;
        var calcs = void 0;
        if (highLightMode == 1) {
            calcs = calculateBallFrequency(rr, rows);
        }
        else {
            var precounts = calcRowPatterns(rr + 1, rows);
            calcs = calculateBallTriadChain(rr, rows, precounts);
        }
        makeWader(calcs);
        var minCnt = 99999;
        var mxCount = 0;
        for (var ii = 0; ii < rowLen; ii++) {
            if (calcs[ii].summ > mxCount)
                mxCount = calcs[ii].summ;
            if (calcs[ii].summ < minCnt)
                minCnt = calcs[ii].summ;
        }
        var df = mxCount - minCnt;
        var first = calcs.map(function (x) { return x; });
        var lbl = "";
        first.sort(function (aa, bb) { return aa.logr - bb.logr; });
        if (rr == 0) {
            sortedBlue = [];
            for (var ff = 0; ff < first.length; ff++) {
                sortedBlue[ff] = first[ff].ball;
            }
        }
        lbl = '';
        var begin1 = -1;
        var end = -1;
        var begin2 = -1;
        var end2 = -1;
        for (var kk = 0; kk < first.length; kk++) {
            if (ballExists(first[kk].ball, rows[rr])) {
                if (showFirstRow || rr > 0) {
                    lbl = '[' + pad0('' + first[kk].ball, 2) + ']' + lbl;
                    end = kk;
                    if (begin1 == -1) {
                        begin1 = kk;
                    }
                }
                else {
                    lbl = ' ' + pad0('' + first[kk].ball, 2) + ' ' + lbl;
                }
            }
            else {
                lbl = ' ' + pad0('' + first[kk].ball, 2) + ' ' + lbl;
            }
        }
        for (var kk = 0; kk < first.length; kk++) {
            if (ballExists(first[kk].ball, rows[rr])) {
                if (showFirstRow || rr > 0) {
                    if (kk < end) {
                        end2 = kk;
                    }
                    if (begin2 == -1 && kk > begin1) {
                        begin2 = kk;
                    }
                }
            }
        }
        lbl = padLen('' + padLen('' + (rowLen - end - 1), 2) + ':' + padLen('' + (rowLen - begin1 - 1), 2) + '(' + padLen('' + begin1, 2) + '): blue ', 20) + lbl;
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
        var yyy = rowsVisibleCount + 22 + 0.66 * rr + skipRowsCount;
        var xxx = 0 * rowLen / 2;
        if (showFirstRow || rr > 0) {
            var x2 = xxx + (rowLen - 1) / 2;
            markLines.push({ fromX: x2, fromY: yyy, toX: x2 - begin2 / 2, toY: yyy, color: blue2, manual: false });
            markLines.push({ fromX: xxx, fromY: yyy, toX: x2 - end2 / 2, toY: yyy, color: blue2, manual: false });
            markLines.push({ fromX: x2, fromY: yyy, toX: x2 - begin1 / 2, toY: yyy, color: blue, manual: false });
            markLines.push({ fromX: xxx, fromY: yyy, toX: x2 - end / 2, toY: yyy, color: blue, manual: false });
        }
        //console.log(begin1,end);
        blueLeftRight.push({ left: rowLen - end, right: begin1 });
        if (showFirstRow || rr > 0) {
            begin1 = rowLen + 1;
            end = 0;
            var begin2_1 = rowLen + 1;
            var end2_1 = 0;
            for (var kk = 0; kk < rows[rr].balls.length; kk++) {
                if (rows[rr].balls[kk] < begin1)
                    begin1 = rows[rr].balls[kk];
                if (rows[rr].balls[kk] > end)
                    end = rows[rr].balls[kk];
            }
            for (var kk = 0; kk < rows[rr].balls.length; kk++) {
                if (rows[rr].balls[kk] < begin2_1 && rows[rr].balls[kk] > begin1)
                    begin2_1 = rows[rr].balls[kk];
                if (rows[rr].balls[kk] > end2_1 && rows[rr].balls[kk] < end)
                    end2_1 = rows[rr].balls[kk];
            }
            begin1--;
            end--;
            begin2_1--;
            end2_1--;
            yyy = rowsVisibleCount + 22 + 0.66 * rr + skipRowsCount;
            xxx = 3 * rowLen / 2;
            markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + begin2_1 / 2, toY: yyy, color: red2, manual: false });
            markLines.push({ fromX: xxx + end2_1 / 2, fromY: yyy, toX: xxx + (rowLen - 1) / 2, toY: yyy, color: red2, manual: false });
            markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + begin1 / 2, toY: yyy, color: red, manual: false });
            markLines.push({ fromX: xxx + end / 2, fromY: yyy, toX: xxx + (rowLen - 1) / 2, toY: yyy, color: red, manual: false });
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
        }
        else {
            paintCellsGreen(svg, rr, rows);
        }
        //paintCellsGreen(ratioPre, calcs, minCnt, svg, df, rr, rows);
    }
    var szDiff = 6;
    for (var mmm = 0; mmm < 98 - szDiff; mmm++) {
        var blueLeftDiffSumm = 0;
        var blueRighDiffSumm = 0;
        for (var ii = 1; ii < szDiff; ii++) {
            blueLeftDiffSumm = blueLeftDiffSumm + Math.abs(blueLeftRight[mmm + ii].left - blueLeftRight[mmm + ii + 1].left);
            blueRighDiffSumm = blueRighDiffSumm + Math.abs(blueLeftRight[mmm + ii].right - blueLeftRight[mmm + ii + 1].right);
        }
        blueLeftDiffSumm = blueLeftDiffSumm / szDiff;
        blueRighDiffSumm = blueRighDiffSumm / szDiff;
        //var span: HTMLElement = (document.getElementById('statdump') as any) as HTMLElement;
        //span.innerText = '' + szDiff + ": blue diff: " + Math.round(blueLeftDiffSumm) + ' | ' + Math.round(blueRighDiffSumm);
        //console.log(mmm, Math.round(blueLeftDiffSumm), Math.round(blueRighDiffSumm));
        var yyy = rowsVisibleCount + 22 + 0.66 * mmm + skipRowsCount + 0.33;
        var xxx = 0 * rowLen / 2;
        var invLeftWidth = blueLeftDiffSumm * blueLeftDiffSumm / 10;
        var invRightWidth = blueRighDiffSumm * blueRighDiffSumm / 10;
        //console.log(mmm, invLeftWidth, invRightWidth);
        markLines.push({ fromX: xxx, fromY: yyy, toX: xxx + invLeftWidth, toY: yyy, color: mgnt, manual: false, light: true });
        markLines.push({ fromX: xxx + rowLen / 2 - invRightWidth, fromY: yyy, toX: xxx + rowLen / 2, toY: yyy, color: mgnt, manual: false, light: true });
    }
}
function paintCellsBlue(ratioPre, calcs, minCnt, svg, df, rr) {
    for (var ii = 0; ii < rowLen; ii++) {
        var idx = ratioPre * (calcs[ii].summ - minCnt) / df;
        //let color = 'rgba(0,0,255,' + idx + ')';
        var colorP = Math.floor(255 * (1 - idx));
        var color = 'rgba(' + colorP + ',' + colorP + ',255)';
        //color='rgba(0,0,255,0.5)';
        addRect(svg, ii * cellSize - 0 * cellSize + 0 * rowLen * cellSize, topShift + 0 * cellSize + rr * cellSize, cellSize, cellSize //- 0.1
        , color);
        addRect(svg, ii * cellSize - 0 * cellSize + 1 * rowLen * cellSize, topShift + 0 * cellSize + rr * cellSize, cellSize, cellSize //- 0.1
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
function rayPoints(len, raydegr) {
    raydegr = raydegr % 360;
    var ray = raydegr - 180;
    if (raydegr > 270)
        ray = 360 - raydegr;
    var gr = Math.PI / 180;
    //console.log(raydegr, ray)
    var points = [];
    var preX = -1;
    var preY = -1;
    for (var st = 1; st <= len; st++) {
        var xx = Math.round(st * Math.cos(ray * gr));
        var yy = Math.round(st * Math.sin(ray * gr));
        if (preX == xx || preY == yy) {
            //
        }
        else {
            if (yy > 0) {
                preX = xx;
                preY = yy;
                //console.log('x', xx, 'y', yy);
                points.push([xx, yy]);
            }
        }
    }
    if (raydegr >= 90 && raydegr <= 270) {
        for (var nn = 0; nn < points.length; nn++) {
            points[nn][0] = -points[nn][0];
        }
    }
    if (raydegr >= 180 && raydegr <= 360) {
        for (var nn = 0; nn < points.length; nn++) {
            points[nn][1] = -points[nn][1];
        }
    }
    return points;
}
function ray2points(xx, points, rowIdx, rows) {
    var found = [];
    for (var pp = 0; pp < points.length; pp++) {
        if (ballExists(xx + 1 + points[pp][0], rows[rowIdx - points[pp][1]])) {
            found.push(pp);
        }
    }
    return found;
}
function rayConsistsPoints(ray, xx, rowIdx, rows) {
    if (ray2points(xx, rayPoints(4, ray), rowIdx, rows).length > 0) {
        if (ray2points(xx, rayPoints(6, ray), rowIdx, rows).length > 1) {
            if (ray2points(xx, rayPoints(7, ray), rowIdx, rows).length > 2) {
                return true;
            }
        }
    }
    return false;
}
function sectorConsistsPointsAt(mindistance, maxdistance, minray, maxray, xx, rowIdx, rows) {
    var gr = Math.PI / 180;
    var cnt = 0;
    //let skipX: number[] = [];
    //let skipY: number[] = [];
    var skippoints = [];
    for (var distance = mindistance; distance <= maxdistance; distance++) {
        var _loop_1 = function (rr) {
            var raydegr = rr % 360;
            var ray = raydegr - 180;
            if (raydegr > 270)
                ray = 360 - raydegr;
            var point = {
                px: Math.round(distance * Math.cos(ray * gr)),
                py: Math.round(distance * Math.sin(ray * gr))
            };
            if (rr >= 90 && rr <= 270)
                point.px = -point.px;
            if (rr >= 180 && rr <= 360)
                point.py = -point.py;
            if (skippoints.filter(function (element, index, array) { return element.px == point.px && element.py == point.py; }).length) {
                //
            }
            else {
                skippoints.push(point);
                if (ballExists(xx + 1 + point.px, rows[rowIdx - point.py])) {
                    cnt++;
                }
            }
        };
        for (var rr = minray; rr <= maxray; rr = rr + 1) {
            _loop_1(rr);
        }
    }
    return cnt;
}
function pointsInRay(start, end, raydegr) {
    raydegr = raydegr % 360;
    var ray = raydegr - 180;
    if (raydegr > 270)
        ray = 360 - raydegr;
    var gr = Math.PI / 180;
    var points = [];
    var _loop_2 = function (st) {
        var xx = Math.floor(st * Math.cos(ray * gr));
        var yy = Math.floor(st * Math.sin(ray * gr));
        if (yy > 0) {
            if (points.find(function (xy) { return xy.px == xx && xy.py == yy; })) {
                //
            }
            else {
                points.push({ px: xx, py: yy });
            }
        }
    };
    for (var st = start; st <= end; st = st + 0.5) {
        _loop_2(st);
    }
    if (raydegr >= 90 && raydegr <= 270) {
        points.forEach(function (xy) { return xy.px = -xy.px; });
    }
    if (raydegr >= 180 && raydegr <= 360) {
        points.forEach(function (xy) { return xy.py = -xy.py; });
    }
    return points;
}
function rayBallCount(start, end, raydegr, xx, rowIdx, rows) {
    var points = pointsInRay(start, end, raydegr);
    var cnt = 0;
    for (var ii = 0; ii < points.length; ii++) {
        if (ballExists(xx + 1 + points[ii].px, rows[rowIdx - points[ii].py])) {
            cnt++;
        }
    }
    return cnt;
}
//let firstCellColors: { b: number, v: number }[] = [];
//let firstCellColors: number[] = [];
function paintCellsGreen(svg, rowIdx, rows) {
    var cellColors = [];
    for (var xx = 0; xx < rowLen; xx++) {
        //if (rowIdx == 4 && (xx + 1 == 5 || xx + 1 == 4)) {
        //cellColors[xx] = cellColors[xx] ? cellColors[xx] : 0.0;
        cellColors[xx] = cellColors[xx] ? cellColors[xx] : { b: xx + 1, v: 0 };
        for (var rr = 270 - 60; rr <= 270 + 60; rr = rr + 5) {
            var aa = rayBallCount(1, 2, rr, xx, rowIdx, rows);
            var bb = rayBallCount(2.5, 3.5, rr, xx, rowIdx, rows);
            var cc = rayBallCount(4, 5.5, rr, xx, rowIdx, rows);
            var dd = rayBallCount(6, 7.5, rr, xx, rowIdx, rows);
            if (aa + bb + cc > 3) {
                cellColors[xx].v = cellColors[xx].v + 16;
            }
            else {
                if (bb + cc + dd > 3) {
                    cellColors[xx].v = cellColors[xx].v + 2;
                }
                else {
                    aa = rayBallCount(1, 3, rr, xx, rowIdx, rows);
                    bb = rayBallCount(3.5, 5.5, rr, xx, rowIdx, rows);
                    cc = rayBallCount(6, 8, rr, xx, rowIdx, rows);
                    dd = rayBallCount(8.5, 10.5, rr, xx, rowIdx, rows);
                    if (aa + bb + cc > 3) {
                        cellColors[xx].v = cellColors[xx].v + 9;
                    }
                    else {
                        if (bb + cc + dd > 3) {
                            cellColors[xx].v = cellColors[xx].v + 1;
                        }
                    }
                }
            }
        }
    }
    var max = 0;
    for (var xx = 0; xx < rowLen; xx++) {
        if (max < cellColors[xx].v) {
            max = cellColors[xx].v;
        }
    }
    for (var xx = 0; xx < rowLen; xx++) {
        var idx = cellColors[xx].v / max;
        idx = (idx) ? idx : 0;
        if (idx > 1) {
            idx = 1;
        }
        idx = 255 - idx * 255;
        addRect(svg, xx * cellSize - 0 * cellSize + 0 * rowLen * cellSize, topShift + 0 * cellSize + rowIdx * cellSize, cellSize, cellSize, 'rgba(' + idx + ',' + idx + ',' + idx + ',1)');
        addRect(svg, xx * cellSize - 0 * cellSize + 1 * rowLen * cellSize, topShift + 0 * cellSize + rowIdx * cellSize, cellSize, cellSize, 'rgba(' + idx + ',' + idx + ',' + idx + ',1)');
    }
    if (rowIdx == 0) {
        //console.log('row',rows[rowIdx].balls);
        var txt = 'color index ';
        var zeroCell = 0;
        var zeroBall = 0;
        for (var ii = 0; ii < cellColors.length; ii++) {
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
        var sorted = cellColors.sort(function (a, b) { return b.v - a.v; });
        var firstLimit = 5;
        var firstCount = 0;
        for (var bb = 0; bb < rows[rowIdx].balls.length; bb++) {
            for (var kk = 0; kk < firstLimit; kk++) {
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
function paintCellsGreen333(svg, rowIdx, rows) {
    var cellColors = [];
    for (var xx = 0; xx < rowLen; xx++) {
        cellColors[xx] = cellColors[xx] ? cellColors[xx] : 0.0;
        //if (rowIdx == 1 && xx == 4) {
        for (var gg = 270 - 60; gg <= 270 + 60; gg = gg + 10) {
            var left = sectorConsistsPointsAt(2, 8, gg - 15, gg - 5, xx, rowIdx, rows);
            var center = sectorConsistsPointsAt(2, 8, gg - 5, gg + 5, xx, rowIdx, rows);
            var right = sectorConsistsPointsAt(2, 8, gg + 5, gg + 15, xx, rowIdx, rows);
            if (center >= 3 && (center > 2 * left || center > 2 * right)) {
                if (sectorConsistsPointsAt(3, 3, gg - 5, gg + 5, xx, rowIdx, rows)) {
                    cellColors[xx] = cellColors[xx] + 2 * center;
                }
                else {
                    if (sectorConsistsPointsAt(2, 2, gg - 5, gg + 5, xx, rowIdx, rows)) {
                        cellColors[xx] = cellColors[xx] + 4 * center;
                    }
                    else {
                        if (sectorConsistsPointsAt(1, 1, gg - 5, gg + 5, xx, rowIdx, rows)) {
                            cellColors[xx] = cellColors[xx] + 8 * center;
                        }
                        else {
                            cellColors[xx] = cellColors[xx] + 1 * center;
                        }
                    }
                }
            }
            //console.log(gg,center);
        }
        //}
    }
    var max = 0;
    for (var xx = 0; xx < rowLen; xx++) {
        if (max < cellColors[xx]) {
            max = cellColors[xx];
        }
    }
    var m3 = Math.round(max / 3);
    var cnt0 = 0;
    var cnt1 = 0;
    var cnt2 = 0;
    var cnt3 = 0;
    for (var xx = 0; xx < rowLen; xx++) {
        cellColors[xx] = Math.round(cellColors[xx] / m3);
        if (cellColors[xx] == 0)
            cnt0++;
        if (cellColors[xx] == 1)
            cnt1++;
        if (cellColors[xx] == 2)
            cnt2++;
        if (cellColors[xx] == 3)
            cnt3++;
    }
    max = 3;
    if (rowIdx == 0) {
        console.log(rowIdx, 'white', cnt0, Math.round(1000 * ballsInRow * cnt0 / rowLen) / 1000, 'grey', cnt1, Math.round(1000 * ballsInRow * cnt1 / rowLen) / 1000, 'dark', cnt2, Math.round(1000 * ballsInRow * cnt2 / rowLen) / 1000, 'black', cnt3, Math.round(1000 * ballsInRow * cnt3 / rowLen) / 1000
        //, cellColors
        );
    }
    for (var xx = 0; xx < rowLen; xx++) {
        var idx = cellColors[xx] / max;
        idx = (idx) ? idx : 0;
        if (idx > 1) {
            idx = 1;
        }
        idx = 255 - idx * 255;
        addRect(svg, xx * cellSize - 0 * cellSize + 0 * rowLen * cellSize, topShift + 0 * cellSize + rowIdx * cellSize, cellSize, cellSize, 'rgba(' + idx + ',' + idx + ',' + idx + ',1)');
        addRect(svg, xx * cellSize - 0 * cellSize + 1 * rowLen * cellSize, topShift + 0 * cellSize + rowIdx * cellSize, cellSize, cellSize, 'rgba(' + idx + ',' + idx + ',' + idx + ',1)');
    }
}
function paintCellsGreen222(//ratioPre: number
//, calcs: { ball: number, fills: { dx1: number, dx2: number }[], summ: number, logr: number }[]
//, minCnt: number
svg
//, df: number
, rr, rows) {
    for (var ii = 0; ii < rowLen; ii++) {
        var idx = 0;
        var stepColor = 4 * ballsInRow;
        for (var kk = 1; kk <= stepColor; kk++) {
            if (ballExists(ii + 1, rows[rr + kk])) {
                idx = idx + 4 * ballsInRow / kk;
            }
        }
        idx = 1 - idx / ballsInRow;
        //idx = ballsInRow * (idx * idx) / (stepColor * stepColor);
        //console.log(idx);
        //let color = 'rgba(0,0,255,' + idx + ')';
        //let colorP = Math.floor(255 * (1 - idx));
        //colorP = colorP * colorP / 255;
        //if (colorP < 0) colorP = 0;
        //if (colorP > 150) colorP = 150;
        if (idx < 0)
            idx = 0;
        if (idx > 1)
            idx = 1;
        var color = 'rgba(0,200,0,' + idx + ')';
        //color='rgba(0,0,255,0.5)';
        addRect(svg, ii * cellSize - 0 * cellSize + 0 * rowLen * cellSize, topShift + 0 * cellSize + rr * cellSize, cellSize, cellSize //- 0.1
        , color);
        addRect(svg, ii * cellSize - 0 * cellSize + 1 * rowLen * cellSize, topShift + 0 * cellSize + rr * cellSize, cellSize, cellSize //- 0.1
        , color);
    }
}
function roundDown(num, base) {
    return Math.floor(num / base) * base;
}
function fillCells() {
    clearSVGgroup(levelA);
    var slicedrows = sliceRows(datarows, skipRowsCount, skipRowsCount + rowsSliceCount + calcLen);
    dumpTriads(levelA, slicedrows);
    dumpInfo(skipRowsCount);
    var len3 = 0.5 * rowLen * cellSize / 3;
    addRect(levelA, len3, topShift + (1 + rowsVisibleCount) * cellSize, len3, rowsVisibleCount * cellSize, '#eee');
    addRect(levelA, rowLen * cellSize / 2 + len3, topShift + (1 + rowsVisibleCount) * cellSize, len3, rowsVisibleCount * cellSize, '#eee');
    addRect(levelA, rowLen * cellSize + len3, topShift + (1 + rowsVisibleCount) * cellSize, len3, rowsVisibleCount * cellSize, '#eee');
    addRect(levelA, 3 * rowLen * cellSize / 2 + len3, topShift + (1 + rowsVisibleCount) * cellSize, len3, rowsVisibleCount * cellSize, '#eee');
    drawStat3(levelA, slicedrows);
    var msgp = document.getElementById('stepsize');
    msgp.innerText = '' + reduceRatio;
    msgp = document.getElementById('calcWide');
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
function clickGoSkip(nn) {
    if (skipRowsCount + nn * reduceRatio >= 0) {
        if (skipRowsCount + nn * reduceRatio < datarows.length - rowsVisibleCount * reduceRatio) {
            skipRowsCount = skipRowsCount + nn * reduceRatio;
            for (var i = 0; i < markLines.length; i++) {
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
    }
    else {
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
    if (reduceRatio < 1)
        reduceRatio = 1;
    addTails();
}
function moreCalcLen() {
    calcLen = calcLen + 1;
    addTails();
}
function lessCalcLen() {
    calcLen = calcLen - 1;
    if (calcLen < 3)
        calcLen = 3;
    addTails();
}
function moreWide() {
    diffWide = diffWide + 1;
    addTails();
}
function lessWide() {
    diffWide = diffWide - 1;
    if (diffWide < 0)
        diffWide = 0;
    addTails();
}
function sobstvennoe(balls) {
    var pre = balls;
    var nxt = [];
    while (1 == 1) {
        nxt = [];
        for (var bb = 1; bb < pre.length; bb++) {
            nxt.push(Math.abs(pre[bb - 1] - pre[bb]));
        }
        if (nxt.length < 2)
            break;
        pre = [];
        for (var bb = 0; bb < nxt.length; bb++) {
            pre[bb] = nxt[bb];
        }
    }
    var r0 = nxt[0];
    if (r0 < 2)
        r0 = -(pre[1] + pre[0]);
    return r0;
}
function padLen(txt, sz) {
    var len = txt.length;
    var add = 0;
    if (len < sz) {
        add = sz - len;
    }
    var rez = txt;
    for (var ii = 0; ii < add; ii++) {
        rez = rez + ' ';
    }
    //console.log(rez,add);
    return rez;
}
function pad0(txt, sz) {
    var len = txt.length;
    var add = 0;
    if (len < sz) {
        add = sz - len;
    }
    var rez = '';
    for (var ii = 0; ii < add; ii++) {
        rez = rez + '0';
    }
    rez = rez + txt;
    return rez;
}
function resetNumbs() {
    var lbl = ' ';
    for (var ii = 0; ii < rowLen; ii++) {
        lbl = lbl + pad0('' + (1 + ii), 2);
        lbl = lbl + '  ';
    }
    dumpInfo2('statnums', padLen('', 20) + lbl);
}
function addTails() {
    clearNonManual();
    var slicedrows = sliceRows(datarows, skipRowsCount, skipRowsCount + rowsSliceCount * 2);
    lastfirst = slicedrows[0];
    dumpRowFills(slicedrows);
    fillCells();
    mindata = [];
    mxdata = [];
    for (var ii = 0; ii < rowLen; ii++) {
        var blue = rowLen - sortedBlue.indexOf(ii + 1) - 1;
        var green = sortedGreen.indexOf(ii + 1);
        var black = sortedGrey.indexOf(ii + 1);
        var blueGreenDiff = Math.abs(blue - green);
        var greenBlackDiff = Math.abs(green - black);
        var blackBlueDiff = Math.abs(black - blue);
        var mx = Math.max(blueGreenDiff, greenBlackDiff, blackBlueDiff);
        mxdata.push({ ball: ii + 1, mx: mx });
        var min = Math.min(blueGreenDiff, greenBlackDiff, blackBlueDiff);
        mindata.push({ ball: ii + 1, min: min, diff: 0 });
        if (ballExists(mindata[mindata.length - 1].ball, slicedrows[0])) {
            mindata[mindata.length - 1].exists = true;
        }
    }
    var lbl = '';
    mxdata.sort(function (a, b) {
        return a.mx - b.mx;
    });
    var begin = -1;
    var end = -1;
    for (var kk = 0; kk < mxdata.length; kk++) {
        if (ballExists(mxdata[kk].ball, slicedrows[0])) {
            if (showFirstRow) {
                lbl = lbl + '[' + pad0('' + mxdata[kk].ball, 2) + ']';
                end = kk;
                if (begin == -1) {
                    begin = kk;
                }
            }
            else {
                lbl = lbl + ' ' + pad0('' + mxdata[kk].ball, 2) + ' ';
            }
        }
        else {
            lbl = lbl + ' ' + pad0('' + mxdata[kk].ball, 2) + ' ';
        }
    }
    dumpInfo2('statpurple', padLen('' + padLen('' + (0 + begin), 2) + ':' + padLen('' + end, 2) + '(' + padLen('' + (rowLen - end - 1), 2) + '): mx:', 20) + lbl);
    lbl = '';
    //let modidata=mindata.slice();
    mindata.sort(function (a, b) {
        return a.min - b.min;
    });
    mincopy = mindata.slice();
    ;
    begin = -1;
    end = -1;
    for (var kk = 0; kk < mindata.length; kk++) {
        if (ballExists(mindata[kk].ball, slicedrows[0])) {
            if (showFirstRow) {
                lbl = lbl + '[' + pad0('' + mindata[kk].ball, 2) + ']';
                end = kk;
                if (begin == -1) {
                    begin = kk;
                }
            }
            else {
                lbl = lbl + ' ' + pad0('' + mindata[kk].ball, 2) + ' ';
            }
        }
        else {
            lbl = lbl + ' ' + pad0('' + mindata[kk].ball, 2) + ' ';
        }
    }
    dumpInfo2('statred', padLen('' + padLen('' + (0 + begin), 2) + ':' + padLen('' + end, 2) + '(' + padLen('' + (rowLen - end - 1), 2) + '): min:', 20) + lbl);
    var minDist = 99;
    var summDist = 0;
    var maxDist = -1;
    var purpleiff = padLen('', 21);
    for (var kk = 0; kk < mxdata.length; kk++) {
        var dist = 0;
        for (var xx = 0; xx < mindata.length; xx++) {
            if (mindata[xx].ball == mxdata[kk].ball) {
                dist = xx - kk;
                break;
            }
        }
        purpleiff = purpleiff + padLen((dist > 0 ? '+' : '') + dist, 4);
        summDist = summDist + Math.abs(dist);
        if (minDist > Math.abs(dist))
            minDist = Math.abs(dist);
        if (maxDist < Math.abs(dist))
            maxDist = Math.abs(dist);
    }
    var avgDist = Math.round(summDist / mindata.length);
    var rediff = padLen('' + minDist + '/' + avgDist + '/' + maxDist, 21);
    for (var kk = 0; kk < mindata.length; kk++) {
        var dist = 0;
        for (var xx = 0; xx < mxdata.length; xx++) {
            if (mxdata[xx].ball == mindata[kk].ball) {
                dist = xx - kk;
                break;
            }
        }
        rediff = rediff + padLen((dist > 0 ? '+' : '') + dist, 4);
        mindata[kk].diff = dist;
    }
    var span = document.getElementById('infopurple');
    span.innerText = purpleiff;
    span = document.getElementById('infored');
    span.innerText = rediff;
    mindata.sort(function (a, b) {
        return Math.abs(a.diff) - Math.abs(b.diff);
    });
    resetNumbs();
    //testTest2();
    //testAbsDiff(skipRowsCount);
    //dumpDiffStat();
}
function addTestLines1(data) {
    var bas = 19;
    for (var ii = 0; ii < data.length; ii++) {
        markLines.push({
            fromX: data[ii].ball - 1,
            fromY: skipRowsCount + 0.85 * (bas / data.length * ii),
            toX: data[ii].ball - 1,
            toY: skipRowsCount + bas,
            color: data[ii].color, manual: true
        });
        markLines.push({
            fromX: data[ii].ball - 1 + rowLen,
            fromY: skipRowsCount + 0.85 * (bas / data.length * ii),
            toX: data[ii].ball - 1 + rowLen,
            toY: skipRowsCount + bas,
            color: data[ii].color, manual: true
        });
    }
}
function addTestLines2(data) {
    var bas = 19;
    for (var ii = 0; ii < data.length; ii++) {
        markLines.push({
            fromX: data[ii].ball - 1,
            fromY: skipRowsCount + 0.85 * (bas - bas / data.length * ii),
            toX: data[ii].ball - 1,
            toY: skipRowsCount + bas,
            color: data[ii].color, manual: true
        });
        markLines.push({
            fromX: data[ii].ball - 1 + rowLen,
            fromY: skipRowsCount + 0.85 * (bas - bas / data.length * ii),
            toX: data[ii].ball - 1 + rowLen,
            toY: skipRowsCount + bas,
            color: data[ii].color, manual: true
        });
    }
}
function arrHas0(arr) {
    for (var ii = 1; ii < arr.length; ii++) {
        if (arr[ii] == 0) {
            return true;
        }
    }
    return false;
}
/*
function dumpStat22() {
    console.log('dumpStat22');
    let counts: number[] = [];
    for (let ii = 1; ii < datarows.length - 3; ii++) {
        let idx = datarows[ii + 0].balls[0];
        if (idx) {
            if (!(counts[idx])) {
                counts[idx] = 0;
            }
            counts[idx]++;
        }
    }
    let itog: number[] = [];
    for (let ii = counts.length - 2; ii > 0; ii--) {
        itog[ii] = Math.round(100 * counts[ii] / datarows.length) + ((itog[ii + 1]) ? itog[ii + 1] : 0);
    }
    console.log(counts, itog);
    console.log(datarows.length);
}
function diffPart(a: number, b: number): number {
    if (a > b) {
        return a / b;
    } else {
        return b / a;
    }
}
function dumpPairsCounts() {
    let start = Math.round(Math.random() * 4321 + 1);
    //let deep=4;
    
    let ball = datarows[start].balls[0];
    console.log('dumpPairsCounts', start, datarows[start], datarows);
    let line = '';
    for (let kk = 0; kk < ball; kk++) {
        line = line + 'I';
    }
    console.log(line, ball);
    let preArr1 = [];
    dumpPairsPatterns(start, preArr1, ball, 1);
    dumpPairsPatterns(start, preArr1, ball, 2);
    dumpPairsPatterns(start, preArr1, ball, 3);
    dumpPairsPatterns(start, preArr1, ball, 4);
    dumpPairsPatterns(start, preArr1, ball, 5);
    dumpPairsPatterns(start, preArr1, ball, 6);
    dumpPairsPatterns(start, preArr1, ball, 7);
    console.log('dumpPairsPatterns', ball, preArr1);
    
}
function dumpPairsPatterns(start, preArr, left, deep) {
    for (let nn = start; nn < start + 100; nn++) {
        if (datarows[nn].balls[0] >= left) {
            let smm = 0;
            for (let dd = 1; dd <= deep; dd++) {
                smm = smm + datarows[nn + dd].balls[0];
            }
            let avg = Math.round(smm / deep);
            if (nn == start) {
                //console.log('first average',smm/deep);
                let line = '';
                for (let kk = 0; kk < smm / deep; kk++) {
                    line = line + '|';
                }
                console.log(line, smm / deep);
            } else {
                preArr[avg] = (preArr[avg]) ? preArr[avg] : [];
                preArr[avg][deep] = (preArr[avg][deep]) ? preArr[avg][deep] : 0;
                preArr[avg][deep]++;
            }
            //console.log(nn,datarows[nn]);
        }
    }
    
}
function randBalls(count: number): number[] {
    let test: number[] = [];
    for (let ii = 0; ii < count; ii++) {
        let ball = Math.floor(Math.random() * rowLen);
        if (test[ball]) {
            ii--;
        } else {
            test[ball] = 1;
        }
    }
    return test;
}
function chackRow(selection: number[], row: BallsRow): number {
    let foundcount = 0;
    for (let ii = 1; ii <= rowLen; ii++) {
        if (selection[ii]) {
            if (ballExists(ii, row)) {
                foundcount++;
            }
        }
    }
    return foundcount;
}
function checkAllRows(count: number) {
    let calcs: number[] = [];
    for (let ii = 1; ii < 5001; ii++) {
        let chk = randBalls(count);
        let cc = chackRow(chk, datarows[ii]);
        calcs[cc] = (calcs[cc]) ? calcs[cc] : 0;
        calcs[cc] = calcs[cc] + 2;
    }
    console.log(Math.floor(count), calcs);
}
*/
/*
function test4(){
    console.log('test4');
    //let high=10;
    //let low=7
    let cntx=0;
    let cless=0;
    let cmore=0;
    for(let ii=2;ii<datarows.length-99;ii++){
        let a0=datarows[ii+0].balls[0];
        let a1=datarows[ii+1].balls[0];
        let a2=datarows[ii+2].balls[0];
        let a3=datarows[ii+3].balls[0];
        if(a1<a2 && a2>a3 ){
            if(a0>=a1 && a0>1){
                console.log('+',a0,a1,a2,a3,':',ii);
                cmore++;
            }else{
                console.log('-',a0,a1,a2,a3,':',ii);
                cless++;
            }
            //console.log(ii);
            cntx++;
        }
    }
    console.log(cntx,cless,cmore,cmore/cntx);
}
*/
function yetAnotherStat() {
    var cnts = [];
    for (var ii = 1; ii < datarows.length; ii++) {
        var nn = datarows[ii].balls[0];
        if (!(cnts[nn]))
            cnts[nn] = 0;
        cnts[nn]++;
    }
    console.log('empty left', cnts);
    for (var ii = 0; ii < cnts.length; ii++) {
        console.log(ii, cnts[ii] / datarows.length);
    }
}
function anotherStat() {
    //let randProbe:number[]=[];
    var sz = 15;
    var ln = 4321;
    var sm0 = 0;
    var sm1 = 0;
    var sm2 = 0;
    var sm3 = 0;
    var sm4 = 0;
    var sm5 = 0;
    var sm6 = 0;
    for (var rn = 1; rn < ln; rn++) {
        //let rn=1+Math.floor(Math.random()*datarows.length-1);
        var hitCount = 0;
        for (var ii = 0; ii < sz; ii++) {
            var nxt = 1 + Math.floor(Math.random() * rowLen);
            //console.log(nxt);
            if (ballExists(nxt, datarows[rn])) {
                hitCount++;
            }
        }
        if (hitCount == 0)
            sm0++;
        if (hitCount == 1)
            sm1++;
        if (hitCount == 2)
            sm2++;
        if (hitCount == 3)
            sm3++;
        if (hitCount == 4)
            sm4++;
        if (hitCount == 5)
            sm5++;
        if (hitCount == 6)
            sm6++;
        //sm=sm+hitCount;
        //if(hitCount>ballsInRow)console.log(rn,':',hitCount);
    }
    console.log('random', sz, ln, '0-6:', sm0 / ln, sm1 / ln, sm2 / ln, sm3 / ln, sm4 / ln, sm5 / ln, sm6 / ln);
}
function testAbsDiff() {
    testDumpAbsDiff(1);
    testDumpAbsDiff(1001);
    testDumpAbsDiff(2001);
    testDumpAbsDiff(3001);
    testDumpAbsDiff(4001);
    /*testDumpAbsDiff(1, 2);
    testDumpAbsDiff(1, 3);
    testDumpAbsDiff(1, 4);
    let frstcnt: number[] = [];
    for (let ff = 1; ff < 5000; ff++) {
        let bl = datarows[ff].balls[0];
        frstcnt[bl] = frstcnt[bl] ? frstcnt[bl] : 0;
        frstcnt[bl]++;
    }
    console.log(frstcnt);*/
}
function testDumpAbsDiff(strt) {
    var count1 = 0;
    var preDiffX = [];
    var preDiffNo = [];
    for (var ff = strt; ff < strt + 1000; ff++) {
        //if (datarows[ff + 1].balls[0] >= maxpre) {
        var sz = 6;
        var smm = 0;
        for (var ii = ff + 1; ii < ff + 1 + sz; ii++) {
            smm = smm + Math.abs(datarows[ii].balls[0] - datarows[ii + 1].balls[0]);
        }
        var avg = Math.round(1 * smm / sz);
        //avg = datarows[ff].balls[0];
        preDiffX[avg] = preDiffX[avg] ? preDiffX[avg] : 0;
        preDiffNo[avg] = preDiffNo[avg] ? preDiffNo[avg] : 0;
        //if (datarows[ff].balls[0] >= mincur) {
        if (datarows[ff].balls[0] > 4) {
            count1++;
            preDiffX[avg]++;
        }
        else {
            preDiffNo[avg]++;
        }
        //}
        /*let frst = datarows[ff].balls[0];
        let sz = 9;
        let smm = 0;
        for (let ii = ff + 1; ii < ff + 1 + sz; ii++) {
            smm = smm + Math.abs(datarows[ii].balls[0] - datarows[ii + 1].balls[0]);
        }
        let avg = smm / sz;
        if (Math.round(avg) == 3) {
            let line = '';
            for (let ii = 0; ii < frst; ii++) {
                line = line + '◼';
            }
            console.log(line, frst, ff,avg);
        } else {
            //console.log(frst);
        }*/
    }
    console.log(count1, preDiffX, preDiffNo);
    var end = Math.max(preDiffX.length, preDiffNo.length);
    for (var ii = 0; ii < end; ii++) {
        console.log(ii, preDiffX[ii] / preDiffNo[ii], '' + preDiffX[ii] + '+' + preDiffNo[ii] + '=' + (preDiffX[ii] + preDiffNo[ii]));
    }
}
function test9() {
    var counts = [];
    for (var ii = 1; ii < datarows.length; ii++) {
        var nn = datarows[ii].balls[0];
        counts[nn] = counts[nn] ? counts[nn] : 0;
        counts[nn]++;
    }
    var last = 1;
    var limit = 5;
    var first = 6;
    var freq = [];
    var antifreq = [];
    var found = 0;
    for (var ii = 1; ii < datarows.length; ii++) {
        var lastBall = datarows[ii].balls[0];
        var cuarr = antifreq;
        if (lastBall == last) {
            cuarr = freq;
        }
        var lenCount = 0;
        for (var kk = 1; ii + kk < datarows.length; kk++) {
            var cuball = datarows[ii + kk].balls[0];
            if (cuball > limit) {
                if (cuball > first) {
                    cuarr[lenCount] = cuarr[lenCount] ? cuarr[lenCount] : 0;
                    cuarr[lenCount]++;
                    found++;
                }
                break;
            }
            lenCount++;
        }
        //}
    }
    console.log(freq);
    console.log(antifreq);
}
function test10() {
    var counts = [0];
    for (var ii = 1; ii < datarows.length; ii++) {
        var first = datarows[ii].balls[0];
        counts[first] = counts[first] ? counts[first] : 0;
        counts[first]++;
    }
    console.log(counts);
    var min = 0;
    for (var ii = 1; ii < counts.length; ii++) {
        console.log(ii, Math.round(100 - 100 * min / datarows.length) + '%');
        min = min + counts[ii];
    }
}
init();
addTails();
//dumpPairsCounts();
//let chk=randBalls(20);
//anotherStat();
//yetAnotherStat();
//testAbsDiff();
//test4();
/*
checkAllRows(rowLen * 1 / 4);
checkAllRows(rowLen * 1 / 2);
checkAllRows(rowLen * 3 / 4);
*/
/*
let row = datarows[Math.round(Math.random() * 5000 + 1)];
console.log(33, row);
for (let ii = 0; ii < 10; ii++) {
    console.log(chackRow(randBalls(33), row));
}
*/
//test10();
//console.log('start', datarows);
//let gr = Math.PI / 180;
/*
console.log(Math.sin(210 * gr));
console.log(Math.sin(240 * gr));
console.log(Math.sin(270 * gr));
console.log(Math.sin(300 * gr));
console.log(Math.sin(330 * gr));
*/
/*
for (let ray = 20; ray <= 90; ray = ray + 10) {
    let points: number[][] = [];
    let preX = -1;
    let preY = -1;
    for (let st = 1; st <= 7; st++) {
        let xx = Math.round(st * Math.cos(ray * gr));
        let yy = Math.round(st * Math.sin(ray * gr));
        if (preX == xx && preY == yy) {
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
    console.log(ray, points);
}



*/
/*
function density9() {
    
    for (let yy = 1; yy < 100; yy++) {
        let cnts:number[] =[];
        for (let xx = 0; xx <= rowLen; xx++) {
            let sing=0;
            for (let dx = 0; dx < 3; dx++) {
                for (let dy = 0; dy < 3; dy++) {
                    if (ballExists(xx + 1 + dx, datarows[yy + dy])) {
                        sing++;
                    }
                }
            }
            cnts.push(sing);
        }
        cnts.sort();
        console.log(yy, cnts);
    }
}
density9();
*/
function test11() {
    console.log('test11', datarows);
    var ssstartIdx = Math.round(Math.random() * 1000);
    //let stepSize = 1;
    console.log('start', ssstartIdx);
    var _loop_3 = function (pp) {
        var stat = [];
        var startIdx = ssstartIdx + pp;
        for (var ii = 0; ii < rowLen; ii++) {
            var exsts = ballExists(ii + 1, datarows[startIdx]);
            var label = '';
            var len = 0;
            for (var stepSize = 1; stepSize < 17; stepSize++) {
                var count = 0;
                for (var kk = 1; kk < 100; kk++) {
                    if (ballExists(ii + 1, datarows[startIdx + kk * stepSize])) {
                        break;
                    }
                    count++;
                }
                label = label + ' ' + count;
                len = len + count;
            }
            label = label + ' ';
            label = '';
            if (exsts) {
                //console.log('[' + (1 + ii) + ']' + label+' : '+len);
                stat.push({ part: '', ball: '[' + (1 + ii) + ']', level: len });
            }
            else {
                //console.log(' ' + (1 + ii) + ' ' + label+' : '+len);
                stat.push({ part: '', ball: ' ' + (1 + ii) + ' ', level: len });
            }
        }
        stat.sort(function (aa, bb) { return aa.level - bb.level; });
        stat.map(function (vv) { return vv.part = padLen(' ', Math.round(10 * vv.level / stat[0].level)); });
        console.log(stat);
    };
    for (var pp = 0; pp < 10; pp++) {
        _loop_3(pp);
    }
}
test11();
