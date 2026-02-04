// =====================
// utils วันที่
// =====================
function today() {
  return new Date().toISOString().split("T")[0];
}

// =====================
// รับคิว (index.html)
// =====================
function getQueue() {
  const queue = Math.floor(Math.random() * 9000) + 1000;
  localStorage.setItem("myQueue", queue);
  localStorage.removeItem("notifiedQueue");
  window.location.href = "menu.html";
}

// =====================
// แสดงคิว (menu.html)
// =====================
if (document.getElementById("queueNumber")) {
  document.getElementById("queueNumber").innerText =
    "หมายเลขคิว: " + localStorage.getItem("myQueue");

  setInterval(checkStatus, 1000);
}

// =====================
// ส่งออเดอร์ (ลูกค้า)
// =====================
function sendOrder() {
  const name = customerName.value;
  const menu = document.getElementById("menu").value;
  const qty = document.getElementById("qty").value;

  if (!name || !menu) {
    alert("กรุณากรอกชื่อและเมนู");
    return;
  }

  const myQueue = localStorage.getItem("myQueue");
  let orders = JSON.parse(localStorage.getItem("orders")) || [];

  // ลบคิวซ้ำ
  orders = orders.filter(o => o.queue != myQueue);

  orders.push({
    queue: myQueue,
    name,
    menu,
    qty,
    status: "pending",
    doneAt: null,
    date: today() // ⭐ เพิ่มวันที่
  });

  localStorage.setItem("orders", JSON.stringify(orders));
  localStorage.removeItem("notifiedQueue");

  document.getElementById("status").innerText =
    "⏳ ร้านกำลังทำออเดอร์...";
}

// =====================
// เช็กสถานะ (ลูกค้า)
// =====================
function checkStatus() {
  const orders = JSON.parse(localStorage.getItem("orders")) || [];
  const myQueue = localStorage.getItem("myQueue");
  const myOrder = orders.find(o => o.queue == myQueue);
  if (!myOrder) return;

  if (myOrder.status === "pending") {
    status.innerText = "⏳ ร้านกำลังทำออเดอร์...";
    return;
  }

  if (myOrder.status === "done") {
    status.innerText = "✅ ออเดอร์ของคุณเสร็จแล้ว!";
    if (!localStorage.getItem("notifiedQueue") && myOrder.doneAt) {
      alert("🎉 ออเดอร์เสร็จแล้ว กรุณามารับสินค้า");
      localStorage.setItem("notifiedQueue", myQueue);
    }
  }
}

// =====================
// ฝั่งร้าน (vendor.html)
// =====================
if (document.getElementById("orders")) {

  const dateInput = document.getElementById("filterDate");
  dateInput.value = today();

  function loadOrders() {
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    const selectedDate = dateInput.value;

    let html = "";

    orders
      .filter(o => o.date === selectedDate)
      .forEach((o, i) => {
        html += `
          <div class="order">
            <p><b>คิว ${o.queue}</b></p>
            <p>ชื่อ: ${o.name}</p>
            <p>${o.menu} x ${o.qty}</p>
            <p>วันที่: ${o.date}</p>
            <p>สถานะ: ${o.status}</p>
            ${
              o.status === "pending"
                ? `<button onclick="finishOrder(${i})">ทำเสร็จแล้ว</button>`
                : "✅ เสร็จแล้ว"
            }
          </div>
        `;
      });

    document.getElementById("orders").innerHTML =
      html || "<p>ไม่มีคิวในวันนี้</p>";
  }

  function finishOrder(index) {
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    orders[index].status = "done";
    orders[index].doneAt = Date.now();
    localStorage.setItem("orders", JSON.stringify(orders));
    loadOrders();
  }

  dateInput.addEventListener("change", loadOrders);

  loadOrders();
  setInterval(loadOrders, 1000);
}
