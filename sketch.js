/* =====================
   색상 설정
===================== */
let blockColor = '#222';
let bgColor = '#f5f5f5';
let exporting = false;

const blockColors = [
    '#000000', // 검정
    '#FFFFFF', // 흰색
    '#FFB3BA', // 파스텔 빨강
    '#FFCCE5', // 베이비핑크
    '#FFD8BA', // 주황
    '#FFFFBA', // 노랑
    '#BAFFC9', // 연두
    '#BAE1FF', // 파랑
    '#E0BAFF', // 보라
    '#FFC4A3', // 살구빛 오렌지 (조화)
    '#A3FFEC', // 민트 (파스텔 느낌)
    '#FFD1FF'  // 연보라/핑크 (부드럽게)
  ];
  
  const bgColors = [
    '#000000', // 검정
    '#FFFFFF', // 흰색
    '#FF4D4D', // 빨강 (선명, 진함)
    '#FF66B2', // 베이비핑크 (선명, 진함)
    '#FF8000', // 주황 (선명, 진함)
    '#FFFF33', // 노랑 (선명, 진함)
    '#33FF88', // 연두 (선명, 진함)
    '#3399FF', // 파랑 (선명, 진함)
    '#9933FF', // 보라 (선명, 진함)
    '#FF8C66', // 살구빛 오렌지 (진하게)
    '#00FFCC', // 민트 (진하게)
    '#FF66FF'  // 연보라/핑크 (진하게)
  ];

/* =====================
   팔레트 생성
===================== */
function createPalette(containerId, colorsArr, isBlock=true) {
    const container = document.getElementById(containerId);
    colorsArr.forEach(c => {
      const div = document.createElement('div');
      div.className = 'color';
      div.style.background = c;
  
      div.addEventListener('mouseenter', () => showSlider(isBlock, div));
      div.addEventListener('mouseleave', () => hideSlider(isBlock));
  
      div.onclick = () => {
        if(isBlock) blockColor = c;
        else {
          bgColor = c;
          setBackgroundColor(bgColor);
        }
        container.querySelectorAll('.color').forEach(el => el.classList.remove('active'));
        div.classList.add('active');
      };
      container.appendChild(div);
    });
  }

  createPalette('blockPalette', blockColors, true);
  createPalette('bgPalette', bgColors, false);

/* =====================
   p5.js 설정
===================== */
const sectorCols = 9;
const sectorRows = 6;
const sectorSize = 5;
const cellSize = 14;
const padding = 6;
let sectors = [];
let cursor = 0;

const digitPatterns = {
    0: [[1,0],[0,1],[1,0],[0,1]],
    1: [[1],[0],[0],[0],[1]],
    2: [[1,0],[0,1],[1,1]],
    3: [[1,1],[0,1],[0,1],[1,0]],
    4: [[1],[1],[0],[1],[0]],
    5: [[1,1],[0,0],[1,0]],
    6: [[1,0],[1,0],[1,1],[1,1]],
    7: [[1],[0],[0],[1],[1]],
    8: [[1,0],[0,1],[1,0]],
    9: [[1,1],[1,0],[0,1],[0,1]]
  };
  
  const heartPattern = [
    [0,1,0,1,0],
    [1,1,1,1,1],
    [1,1,1,1,1],
    [0,1,1,1,0],
    [0,0,1,0,0]
  ];
/* =====================
   캔버스 생성
===================== */
let canvas;

function setup() {
    canvas = createCanvas(758, 530);
    canvas.parent('canvas');

    const container = document.getElementById('container');
    container.style.width = '758px';
    container.style.height = '530px';
    container.style.margin = 'auto'; // 좌우 중앙 정렬

    initSectors();
  }
  
  function windowResized() {
    // 화면 크기에 맞춰 캔버스 자동 리사이즈는 하지 않음 (PNG 영역 고정)
    // 필요시 CSS로 container 크기만 조정 가능
  }

/* =====================
   섹터 초기화
===================== */
function initSectors() {
  sectors = [];
  cursor = 0;
  for (let i = 0; i < sectorCols * sectorRows; i++) {
    sectors.push({ stack: [] });
  }
}

/* =====================
   텍스트 처리
===================== */

function processText() {
    // 기존 섹터 초기화
    initSectors(); 
    const txt = document.getElementById('textInput').value;
    const words = txt.split(/\s+/);

    for (let w of words) {
        if (['love','amour','사랑','사랑해'].includes(w.toLowerCase())) {
            addToSector({ type: 'heart' });
        } else {
            for (let ch of w) {
                const code = ch.charCodeAt(0).toString().split('').map(Number);
                addToSector({ type: 'char', data: code });
            }
        }
        // 단어 사이 공백
        addToSector({ type: 'space' });
    }
}

/* =====================
   섹터 추가
===================== */
function addToSector(obj) {
  sectors[cursor].stack.push(obj);
  cursor = (cursor + 1) % sectors.length;
}

/* =====================
   블럭 그리기
===================== */
function draw() { 
    clear();
    // 섹터 영역 시작 좌표 (보드 중앙)
    const totalWidth  = sectorCols * (sectorSize * cellSize + padding) - padding;
    const totalHeight = sectorRows * (sectorSize * cellSize + padding) - padding;
    const offsetX = (width - totalWidth) / 2;
    const offsetY = (height - totalHeight) / 2;
  
    for (let i = 0; i < sectors.length; i++) {
      if (sectors[i].stack.length === 0) continue;
  
      const col = i % sectorCols;
      const row = Math.floor(i / sectorCols);
      const x = offsetX + col * (sectorSize * cellSize + padding);
      const y = offsetY + row * (sectorSize * cellSize + padding);
  
      const stack = sectors[i].stack;
      const idx = Math.floor(frameCount / 30) % stack.length;
      drawSector(stack[idx], x, y);
    }
    if (exporting) {
        saveCanvas(`frame_${nf(exportFrame, 4)}`, 'png');
        exportFrame++;
    
        if (exportFrame >= EXPORT_FRAMES) {
          exporting = false;
          console.log('PNG export done');
        }
    }
  }

function drawSector(obj, x, y) {
    if (obj.type === 'heart') drawPattern(heartPattern, x, y);
    else if (obj.type === 'space') { return;
      // 공백: 아무것도 그리지 않음
    } else {
      const codes = obj.data; // 유니코드 숫자 배열
      let colOffset = 0;
      codes.forEach(n => {
        drawPattern(digitPatterns[n], x + colOffset * cellSize, y);
        colOffset += digitPatterns[n][0].length; // 숫자 패턴 가로 길이만큼 오프셋
      });
    }
  }
  

  function drawPattern(pattern, x, y) {
    noStroke();
    fill(blockColor);
    for (let i = 0; i < pattern.length; i++) {
      for (let j = 0; j < pattern[i].length; j++) {
        if (pattern[i][j]) {
          rect(
            x + j * cellSize,
            y + i * cellSize,
            cellSize,
            cellSize,
            3 // 약간 둥근 모서리
          );
        }
      }
    }
  }

/* =====================
   배경색 & header 보색
===================== */
function setBackgroundColor(color) {
  document.body.style.background = color;
  const rgb = hexToRgb(color);
  const inverted = `rgb(${255 - rgb.r}, ${255 - rgb.g}, ${255 - rgb.b})`;
  document.querySelector('header').style.color = inverted;
  // text-input 색상 변경
  const input = document.getElementById('textInput');
    if (input) {
        input.style.color = inverted;
    }
  document.documentElement.style.setProperty('--bg-color', color);
}

function hexToRgb(hex) {
  hex = hex.replace('#','');
  const bigint = parseInt(hex,16);
  return { r:(bigint>>16)&255, g:(bigint>>8)&255, b:bigint&255 };
}

/* =====================
   이벤트 바인딩
===================== */
document.getElementById('translateBtn').onclick = processText;
document.getElementById('saveBtn').onclick = () => {
    // 캔버스 내부 섹터 영역 계산
    const totalWidth  = sectorCols * (sectorSize * cellSize + padding) - padding;
    const totalHeight = sectorRows * (sectorSize * cellSize + padding) - padding;
    const offsetX = (width - totalWidth) / 2;
    const offsetY = (height - totalHeight) / 2;
  
    const img = get(offsetX, offsetY, totalWidth, totalHeight); // 캔버스 영역 잘라오기
    save(img, 'love.png'); // PNG로 저장
  };
