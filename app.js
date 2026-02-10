// app.js - Simple Payroll System (DOM Manipulation)

document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const form = document.getElementById('payrollForm');
    const empName = document.getElementById('empName');
    const hours = document.getElementById('hours');
    const rate = document.getElementById('rate');
    const tax = document.getElementById('tax');
    const otherDed = document.getElementById('otherDed');
    const submitBtn = document.getElementById('submitBtn');
    const resetBtn = document.getElementById('resetBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const msg = document.getElementById('msg');
    const tbody = document.getElementById('payrollTbody');
    const sumElements = {
        employees: document.getElementById('sumEmployees'),
        gross: document.getElementById('sumGross'),
        ded: document.getElementById('sumDed'),
        net: document.getElementById('sumNet')
    };

    // Data storage
    let payrollData = [];
    let editingIndex = -1;

    // Utility functions
    function formatCurrency(amount) {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
            minimumFractionDigits: 2
        }).format(amount);
    }

    function showMessage(text, type = 'success') {
        msg.textContent = text;
        msg.className = `msg ${type}`;
        setTimeout(() => {
            msg.textContent = '';
            msg.className = 'msg';
        }, 3000);
    }

    function updateSummary() {
        const totalGross = payrollData.reduce((sum, row) => sum + row.gross, 0);
        const totalDed = payrollData.reduce((sum, row) => sum + row.tax + row.other, 0);
        const totalNet = payrollData.reduce((sum, row) => sum + row.net, 0);

        sumElements.employees.textContent = payrollData.length;
        sumElements.gross.textContent = formatCurrency(totalGross);
        sumElements.ded.textContent = formatCurrency(totalDed);
        sumElements.net.textContent = formatCurrency(totalNet);
    }

    function createRow(data, index) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${data.name}</td>
            <td>${data.hours}</td>
            <td>${formatCurrency(data.rate)}</td>
            <td>${formatCurrency(data.gross)}</td>
            <td>${formatCurrency(data.tax)}</td>
            <td>${formatCurrency(data.other)}</td>
            <td>${formatCurrency(data.net)}</td>
            <td class="actions">
                <button class="btn-edit" data-index="${index}">Edit</button>
                <button class="btn-delete" data-index="${index}">Delete</button>
            </td>
        `;
        return row;
    }

    function addRowToTable(data, index = payrollData.length) {
        const row = createRow(data, index);
        tbody.appendChild(row);
    }

    function updateRowInTable(index, data) {
        const row = tbody.children[index];
        row.innerHTML = createRow(data, index).innerHTML;
    }

    function loadRowToForm(index) {
        const data = payrollData[index];
        empName.value = data.name;
        hours.value = data.hours;
        rate.value = data.rate;
        tax.value = data.taxPercent;
        otherDed.value = data.other;
        editingIndex = index;
        submitBtn.textContent = 'Update Payroll';
    }

    function clearForm() {
        form.reset();
        empName.value = '';
        hours.value = '';
        rate.value = '';
        tax.value = 10;
        otherDed.value = 0;
        editingIndex = -1;
        submitBtn.textContent = 'Add Payroll';
    }

    // Event Listeners
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = empName.value.trim();
        const hoursWorked = parseFloat(hours.value);
        const hourlyRate = parseFloat(rate.value);
        const taxPercent = parseFloat(tax.value);
        const otherDeductions = parseFloat(otherDed.value);

        if (!name || isNaN(hoursWorked) || isNaN(hourlyRate) || isNaN(taxPercent) || isNaN(otherDeductions)) {
            showMessage('Please fill all fields correctly', 'error');
            return;
        }

        // Calculate payroll
        const gross = hoursWorked * hourlyRate;
        const taxDeduction = gross * (taxPercent / 100);
        const netPay = gross - taxDeduction - otherDeductions;

        const payrollRecord = {
            name,
            hours: hoursWorked,
            rate: hourlyRate,
            taxPercent,
            gross,
            tax: taxDeduction,
            other: otherDeductions,
            net: netPay
        };

        if (editingIndex >= 0) {
            // Update existing record
            payrollData[editingIndex] = payrollRecord;
            updateRowInTable(editingIndex, payrollRecord);
            showMessage('Payroll record updated successfully!');
        } else {
            // Add new record
            payrollData.push(payrollRecord);
            addRowToTable(payrollRecord);
            showMessage('Payroll record added successfully!');
        }

        updateSummary();
        clearForm();
    });

    resetBtn.addEventListener('click', clearForm);

    clearAllBtn.addEventListener('click', function() {
        if (payrollData.length === 0) {
            showMessage('No records to clear', 'warning');
            return;
        }
        
        if (confirm('Are you sure you want to clear all records?')) {
            payrollData = [];
            tbody.innerHTML = '';
            updateSummary();
            showMessage('All records cleared!');
        }
    });

    // Table event delegation for Edit/Delete buttons
    tbody.addEventListener('click', function(e) {
        if (e.target.classList.contains('btn-edit')) {
            const index = parseInt(e.target.dataset.index);
            loadRowToForm(index);
            showMessage('Edit mode: Modify values and click Update Payroll');
        } else if (e.target.classList.contains('btn-delete')) {
            const index = parseInt(e.target.dataset.index);
            if (confirm(`Delete ${payrollData[index].name}'s record?`)) {
                payrollData.splice(index, 1);
                tbody.removeChild(tbody.children[index]);
                
                // Re-index remaining rows
                Array.from(tbody.children).forEach((row, i) => {
                    const editBtn = row.querySelector('.btn-edit');
                    const delBtn = row.querySelector('.btn-delete');
                    if (editBtn) editBtn.dataset.index = i;
                    if (delBtn) delBtn.dataset.index = i;
                });
                
                updateSummary();
                showMessage('Record deleted successfully!');
            }
        }
    });

    // Initialize summary
    updateSummary();
});
