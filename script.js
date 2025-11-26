document.addEventListener("DOMContentLoaded", () => {
    const savedOrders = JSON.parse(localStorage.getItem('orders')) || [];
    if (savedOrders.length > 0) savedOrders.forEach(order => addRow(order));
    else addRow();
    updateTotals();

    document.getElementById("salary").addEventListener("input", updateTotals);
});

function addRow(savedData = {}) {
    const clean = x => typeof x === "string" ? x.replace(/[^\w\s.,-]/g, "") : x;
    savedData.address = clean(savedData.address || "");
    savedData.price = clean(savedData.price || "");
    savedData.qty = clean(savedData.qty || "");

    const tableBody = document.getElementById("tableBody");
    const rowCount = tableBody.rows.length + 1;

    const row = document.createElement("tr");
    row.innerHTML = `
        <td>${rowCount}</td>
        <td><input type="text" class="address" value="${savedData.address}"></td>
        <td>
            <select class="waterType">
                <option value="mineral" data-price="30" ${savedData.waterType === 'mineral' ? 'selected' : ''}>Mineral</option>
                <option value="alkaline" data-price="30" ${savedData.waterType === 'alkaline' ? 'selected' : ''}>Alkaline</option>
            </select>
        </td>
        <td><input type="text" class="price" value="${savedData.price}"></td>
        <td><input type="number" class="qty" value="${savedData.qty}"></td>
    `;

    tableBody.appendChild(row);

    const priceInput = row.querySelector(".price");
    const qtyInput = row.querySelector(".qty");
    const typeSelect = row.querySelector(".waterType");

    if (!savedData.price) priceInput.value = typeSelect.options[typeSelect.selectedIndex].dataset.price;

    typeSelect.addEventListener("change", () => {
        const option = typeSelect.options[typeSelect.selectedIndex];
        if (!priceInput.value || priceInput.value.toLowerCase() === "np") {
            priceInput.value = option.dataset.price;
            priceInput.style.color = "black";
        }
        updateTotals();
        saveData();
    });

    priceInput.addEventListener("input", () => {
        priceInput.style.color = priceInput.value.toLowerCase() === "np" ? "red" : "black";
        updateTotals();
        saveData();
    });

    qtyInput.addEventListener("input", () => { updateTotals(); saveData(); });

    autoAddRowIfLast(row);

    setTimeout(() => {
        const wrapper = document.querySelector(".table-wrapper");
        wrapper.scrollTop = wrapper.scrollHeight;
    }, 50);
}

function updateTotals() {
    let grandTotal = 0, totalQty = 0;
    const rows = document.querySelectorAll("#tableBody tr");

    rows.forEach(row => {
        const priceValue = row.querySelector(".price").value;
        const qtyValue = parseFloat(row.querySelector(".qty").value) || 0;
        let price = (priceValue.toLowerCase && priceValue.toLowerCase() === 'np') ? 0 : parseFloat(priceValue) || 0;
        grandTotal += price * qtyValue;
        totalQty += qtyValue;
    });

    document.getElementById("grandTotal").textContent = grandTotal.toFixed(2);
    document.getElementById("totalQuantity").textContent = totalQty;

    const salary = parseFloat(document.getElementById("salary").value) || 0;
    document.getElementById("totalIncome").textContent = (grandTotal - salary).toFixed(2);

    const lastRow = rows[rows.length - 1];
    if (lastRow && lastRow.querySelector(".price").value && lastRow.querySelector(".qty").value) addRow();
}

function autoAddRowIfLast(row) {
    const allRows = document.querySelectorAll("#tableBody tr");
    if (row === allRows[allRows.length - 1]) {
        const price = row.querySelector(".price").value;
        const qty = row.querySelector(".qty").value;
        if (price && qty) addRow();
    }
}

function saveData() {
    const rows = document.querySelectorAll("#tableBody tr");
    const clean = str => str.replace(/[^\w\s.,-]/g, "");
    const data = [];
    rows.forEach(row => {
        const address = clean(row.querySelector(".address").value);
        const waterType = row.querySelector(".waterType").value;
        const price = clean(row.querySelector(".price").value);
        const qty = clean(row.querySelector(".qty").value);
        if (address || waterType || price || qty) data.push({ address, waterType, price, qty });
    });
    localStorage.setItem("orders", JSON.stringify(data));
}

function clearData() {
    localStorage.removeItem("orders");
    document.getElementById("tableBody").innerHTML = "";
    addRow();
    updateTotals();
}

// -------------------------------
// EXPORT PDF (Totals as Table)
// -------------------------------
function exportPDF() {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'pt', 'a4');

    // -------------------------
    // MAIN TABLE
    // -------------------------
    const headers = [["#", "Address", "M/A", "Price", "Qty"]];

    const data = [];
    document.querySelectorAll("#tableBody tr").forEach(row => {
        const cells = row.querySelectorAll("td");
        if (cells.length < 5) return;

        data.push([
            cells[0].innerText.trim(),
            cells[1].querySelector("input").value.trim(),
            cells[2].querySelector("select").value.trim(),
            cells[3].querySelector("input").value.trim(),
            cells[4].querySelector("input").value.trim()
        ]);
    });

    // Totals inside table last row
    data.push([
        "Totals",
        "",
        "",
        cleanPDF("₱" + document.getElementById("grandTotal").textContent),
        cleanPDF(document.getElementById("totalQuantity").textContent)
    ]);

    pdf.autoTable({
        head: headers,
        body: data,
        startY: 40,
        theme: 'grid',
        headStyles: { fillColor: [0, 97, 0], textColor: 255 },
        styles: { fontSize: 10 }
    });

    // -------------------------
    // 4-COLUMN TOTALS TABLE
    // -------------------------
    const totalsHeaders = [["Total Gallons", "Total Sales", "Salary", "Total Income"]];
    const totalsBody = [[
        cleanPDF(document.getElementById("totalQuantity").textContent),
        cleanPDF("₱" + document.getElementById("grandTotal").textContent),
        cleanPDF("₱" + document.getElementById("salary").value),
        cleanPDF("₱" + document.getElementById("totalIncome").textContent)
    ]];

    pdf.autoTable({
        head: totalsHeaders,
        body: totalsBody,
        margin: { top: 10 },
        startY: pdf.lastAutoTable.finalY + 30,
        theme: "grid",
        styles: { fontSize: 12, halign: "center" },
        headStyles: { fillColor: [0, 0, 0], textColor: 255 }
    });

    pdf.save("water-orders.pdf");
}

// Clean strange characters so NO GIBBERISH
function cleanPDF(text) {
    return String(text).replace(/[^\w\s.,₱-]/g, "");
}
