const scene = document.querySelector('a-scene');
const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const dragonTarget = document.querySelector('#dragon-target');
const catMotion = document.querySelector('#cat-motion');
const catCharacter = document.querySelector('#cat-character');
const powerRing = document.querySelector('#power-ring');
const catStatus = document.querySelector('#cat-status');
const itemStatus = document.querySelector('#item-status');
const message = document.querySelector('#message');

// เก็บสถานะการ์ดแยกกัน ทำให้ส่องใบไหนก่อนก็ได้
const state = { catSeen: false, itemSeen: false, dragonSeen: false };
let powered = false;
let scared = false;

function shouldPowerCat() {
  return state.catSeen && state.itemSeen;
}

function render() {
  const nextPowered = shouldPowerCat();
  const nextScared = state.catSeen && state.dragonSeen;
  catStatus.textContent = state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  itemStatus.textContent = state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';

  if (nextPowered !== powered) {
    powered = nextPowered;
    powerRing.setAttribute('visible', powered);
    message.classList.toggle('powered', powered);

    if (powered) {
      catMotion.setAttribute('animation__power', {
        property: 'position', from: '0 0 0', to: '0 0.12 0',
        dur: 420, dir: 'alternate', loop: true, easing: 'easeInOutSine'
      });
    } else {
      catMotion.removeAttribute('animation__power');
      catMotion.setAttribute('position', '0 0 0');
    }
  }

  if (nextScared !== scared) {
    scared = nextScared;
    if (scared) {
      catCharacter.setAttribute('animation__scared', {
        property: 'rotation', from: '0 0 -7', to: '0 0 7',
        dur: 75, dir: 'alternate', loop: true, easing: 'easeInOutSine'
      });
    } else {
      catCharacter.removeAttribute('animation__scared');
      catCharacter.setAttribute('rotation', '0 0 0');
    }
  }

  if (scared) {
    message.textContent = 'แมวสั่นกลัวมังกร!';
  } else if (powered) {
    message.textContent = 'แมวได้พลังแล้ว! · วงแหวนพลังทำงาน';
  } else if (state.catSeen) {
    message.textContent = 'แมวรอไอเท็ม · ขยับการ์ดไอเท็มเข้ากล้อง';
  } else if (state.itemSeen) {
    message.textContent = 'พบไอเท็ม · ขยับการ์ดแมวเข้ากล้อง';
  } else {
    message.textContent = 'ส่องการ์ดแมวหรือการ์ดไอเท็ม';
  }
}

// key ระบุว่าจะอัปเดต catSeen หรือ itemSeen ตามการ์ดที่ส่งเข้ามา
function watchTarget(target, key) {
  // พบการ์ดใบนี้ ให้ตั้งสถานะเป็น true แล้วตรวจเงื่อนไขทั้งคู่อีกครั้ง
  target.addEventListener('targetFound', () => {
    state[key] = true;
    render();
  });
  // ติดตามการ์ดใบนี้ไม่ได้แล้ว ให้ตั้งสถานะเป็น false แล้วอัปเดตหน้าจอและพลังของแมว
  target.addEventListener('targetLost', () => {
    state[key] = false;
    render();
  });
}

watchTarget(catTarget, 'catSeen');
watchTarget(itemTarget, 'itemSeen');
watchTarget(dragonTarget, 'dragonSeen');
scene.addEventListener('arReady', render);
scene.addEventListener('arError', () => {
  message.textContent = 'เปิด AR ไม่ได้ · ตรวจสิทธิ์กล้องและพาธไฟล์ .mind';
});
if (!window.isSecureContext) {
  message.textContent = 'เปิดผ่านลิงก์ HTTPS ของ GitHub Pages เพื่อใช้กล้อง';
}
