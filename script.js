let transactionCount = 0;

const nameInput = document.getElementById('custName');
const consumptionInput = document.getElementById('consumption');
const typeSelect = document.getElementById('custType');
const generateBtn = document.getElementById('generateBtn');
const resetBtn = document.getElementById('resetBtn');
const counterDisplay = document.getElementById('counter');
const outputDiv = document.getElementById('output');
const errorMsg = document.getElementById('errorMsg');

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyyL2OT6ADKjYOde_Ecn6qzIvZjQbDZre6CMRHp_bJcQnB0M636pWtnIBC-7M7UHyK6SA/exec";

function getRate(consumption) {
  if (consumption >= 1 && consumption <= 20) {
    return 25.00;
  } else if (consumption >= 21 && consumption <= 40) {
    return 35.00;
  } else if (consumption >= 41 && consumption <= 60) {
    return 45.00;
  } else if (consumption > 60) {
    return 60.00;
  } else {
    return 0;
  }
}


function getDiscountRate(customerType) {
  switch (customerType) {
    case "Senior Citizen":
      return 0.25;
    case "Solo Parent":
      return 0.15;
    case "Regular":
    default:
      return 0;
  }
}

function validateInputs(name, consumption) {
  if (name.trim() === "") {
    return "Customer name is required.";
  }
  if (isNaN(consumption) || consumption <= 0) {
    return "Please enter a valid water consumption (greater than 0).";
  }
  return null;
}

generateBtn.addEventListener('click', function () {
  const name = nameInput.value;
  const consumption = parseFloat(consumptionInput.value);
  const customerType = typeSelect.value;

  const validationError = validateInputs(name, consumption);
  if (validationError) {
    errorMsg.textContent = validationError;
    errorMsg.style.display = "block";
    return;
  }
  errorMsg.style.display = "none";

  const rate = getRate(consumption);
  const amount = consumption * rate;
  const discountRate = getDiscountRate(customerType);
  const discount = amount * discountRate;
  const totalBill = amount - discount;

  transactionCount++;
  counterDisplay.textContent = "Transactions Processed : " + transactionCount;

  const lines = [
    "================================",
    "        WATER BILLING",
    "================================",
    "",
    "Customer Name : " + name,
    "Customer Type : " + customerType,
    "Water Usage   : " + consumption + " cu.m",
    "Rate          : \u20B1" + rate.toFixed(2) + " / cu.m",
    "--------------------------------",
    "Amount        : \u20B1" + amount.toFixed(2),
    "Discount      : \u20B1" + discount.toFixed(2),
    "--------------------------------",
    "TOTAL BILL    : \u20B1" + totalBill.toFixed(2),
    "================================"
  ];

  let receiptText = "";
  for (let i = 0; i < lines.length; i++) {
    receiptText += lines[i] + "\n";
  }

  outputDiv.textContent = receiptText;

  recordTransaction(name, consumption, customerType, rate, amount, discount, totalBill);
});

resetBtn.addEventListener('click', function () {
  nameInput.value = "";
  consumptionInput.value = "";
  typeSelect.value = "Regular";
  errorMsg.textContent = "";
  errorMsg.style.display = "none";
  outputDiv.textContent = "";
});

function recordTransaction(name, consumption, customerType, rate, amount, discount, totalBill) {
  if (SCRIPT_URL.includes("PASTE_YOUR")) {
    console.warn("Google Apps Script URL not yet configured. Skipping recording.");
    return;
  }

  fetch(SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify({
      name: name,
      consumption: consumption,
      customerType: customerType,
      rate: rate,
      amount: amount.toFixed(2),
      discount: discount.toFixed(2),
      totalBill: totalBill.toFixed(2),
      timestamp: new Date().toLocaleString()
    }),
    headers: { "Content-Type": "text/plain" }
  })
  .then(response => response.text())
  .then(result => console.log("Recorded:", result))
  .catch(error => console.error("Error recording transaction:", error));
}