// API URL Prefix
const API_URL = "";

// Global State
let state = {
    clients: [],
    products: [],
    invoices: [],
    feed: [],
    dashboard: null,
    settings: {
        business_name: "H&B Cookware Store",
        phone: "0300-1234567",
        address: "Gujranwala Wholesale Market, Gujranwala"
    },
    activeClientId: null,
    
    // Ledger Pagination State
    activeLedgerEntries: [],
    ledgerPage: 1,
    ledgerLimit: 15
};

// Chart instances tracker
let salesChartInstance = null;
let categoriesChartInstance = null;

// DOM Elements
const doc = {
    tabs: document.querySelectorAll(".nav-menu .nav-item"),
    tabPanels: document.querySelectorAll(".tab-panel"),
    tabTitle: document.getElementById("tab-title"),
    tabSubtitle: document.getElementById("tab-subtitle"),
    liveDate: document.getElementById("live-date"),
    sidebarBusinessName: document.getElementById("sidebar-business-name"),
    
    // Feed Tab
    feedTimeline: document.getElementById("feed-timeline"),

    // Dashboard Tab
    dashOutstanding: document.getElementById("dash-outstanding"),
    dashReceived: document.getElementById("dash-received"),
    dashClientsCount: document.getElementById("dash-clients-count"),
    dashStockAlerts: document.getElementById("dash-stock-alerts"),

    // Clients Tab View 3A
    clientsListView: document.getElementById("clients-list-view"),
    clientsCardsContainer: document.getElementById("clients-cards-container"),
    searchClients: document.getElementById("search-clients"),
    btnClientModal: document.getElementById("btn-add-client-modal"),
    
    // Client Ledger View 3B
    clientLedgerView: document.getElementById("client-ledger-view"),
    btnBackToClients: document.getElementById("btn-back-to-clients"),
    ledgerClientName: document.getElementById("ledger-client-name"),
    ledgerClientDetails: document.getElementById("ledger-client-details"),
    ledgerOpBal: document.getElementById("ledger-op-bal"),
    ledgerTotalDebit: document.getElementById("ledger-total-debit"),
    ledgerTotalCredit: document.getElementById("ledger-total-credit"),
    ledgerCurrentBal: document.getElementById("ledger-current-bal"),
    ledgerTbody: document.getElementById("ledger-tbody"),
    ledgerTfoot: document.getElementById("ledger-tfoot"),
    btnOpenBillingModal: document.getElementById("btn-open-billing-modal"),
    btnOpenPaymentModal: document.getElementById("btn-open-payment-modal"),
    btnPrintLedger: document.getElementById("btn-print-ledger"),
    
    ledgerPaginationInfo: document.getElementById("ledger-pagination-info"),
    btnLedgerPrev: document.getElementById("btn-ledger-prev"),
    btnLedgerNext: document.getElementById("btn-ledger-next"),

    // Inventory Tab
    productsTbody: document.getElementById("products-tbody"),
    btnProductModal: document.getElementById("btn-add-product-modal"),
    searchProducts: document.getElementById("search-products"),

    // Reports Tab
    reportClientSelect: document.getElementById("report-client"),
    reportStartDate: document.getElementById("report-start-date"),
    reportEndDate: document.getElementById("report-end-date"),
    btnGenerateReport: document.getElementById("btn-generate-report"),
    reportOutputView: document.getElementById("report-output-view"),
    reportSalesVal: document.getElementById("report-sales-val"),
    reportPaymentsVal: document.getElementById("report-payments-val"),
    reportNetVal: document.getElementById("report-net-val"),
    reportTbody: document.getElementById("report-tbody"),
    btnPrintReport: document.getElementById("btn-print-report"),

    // Settings Tab
    formSettings: document.getElementById("form-settings"),
    settingsBusinessName: document.getElementById("settings-business-name"),
    settingsPhone: document.getElementById("settings-phone"),
    settingsAddress: document.getElementById("settings-address"),
    
    formChangePassword: document.getElementById("form-change-password"),
    pwdOld: document.getElementById("pwd-old"),
    pwdNew: document.getElementById("pwd-new"),
    formCreateStaff: document.getElementById("form-create-staff"),
    staffName: document.getElementById("staff-name"),
    staffUsername: document.getElementById("staff-username"),
    staffPwd: document.getElementById("staff-pwd"),
    usersTbody: document.getElementById("users-tbody"),

    // Modals
    modalClient: document.getElementById("modal-client"),
    modalProduct: document.getElementById("modal-product"),
    modalStock: document.getElementById("modal-stock"),
    modalBilling: document.getElementById("modal-billing"),
    modalPayment: document.getElementById("modal-payment"),
    
    formClient: document.getElementById("form-client"),
    formProduct: document.getElementById("form-product"),
    formStock: document.getElementById("form-stock"),
    formLedgerPayment: document.getElementById("form-ledger-payment"),
    btnCloseModals: document.querySelectorAll(".btn-close-modal"),

    // Billing Form
    billingModalTitle: document.getElementById("billing-modal-title"),
    editInvoiceId: document.getElementById("edit-invoice-id"),
    billClientDisplay: document.getElementById("bill-client-display"),
    invNumber: document.getElementById("inv-number"),
    invDate: document.getElementById("inv-date"),
    itemsTbody: document.getElementById("invoice-items-tbody"),
    btnAddRow: document.getElementById("btn-add-row"),
    btnSaveInvoice: document.getElementById("btn-save-invoice"),
    btnPrintInvoice: document.getElementById("btn-print-invoice"),
    summarySubtotal: document.getElementById("summary-subtotal"),
    invReceived: document.getElementById("inv-received"),
    summaryBalance: document.getElementById("summary-balance"),
    billProofFile: document.getElementById("bill-proof-file"),
    billProofStatus: document.getElementById("bill-proof-status"),
    billProofPath: document.getElementById("bill-proof-path"),

    // Payment Form
    paymentModalTitle: document.getElementById("payment-modal-title"),
    payClientDisplay: document.getElementById("pay-client-display"),
    ledgerPayClientId: document.getElementById("ledger-pay-client-id"),
    editPaymentLedgerId: document.getElementById("edit-payment-ledger-id"),
    ledgerPayDate: document.getElementById("ledger-pay-date"),
    ledgerPayAmount: document.getElementById("ledger-pay-amount"),
    ledgerPayDesc: document.getElementById("ledger-pay-desc"),
    payProofFile: document.getElementById("pay-proof-file"),
    payProofPath: document.getElementById("pay-proof-path"),
    payProofStatus: document.getElementById("pay-proof-status"),

    // Stock Adjustment Form
    stockProductId: document.getElementById("stock-product-id"),
    stockProductTitle: document.getElementById("stock-product-title"),
    stockQtyAdd: document.getElementById("stock-qty-add"),

    // Toasts
    toastContainer: document.getElementById("toast-container")
};

// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
    setupDateTime();
    setupTabSwitching();
    setupModalHandlers();
    setupBillingEventHandlers();
    setupClientHandlers();
    setupProductHandlers();
    setupStockHandlers();
    setupSettingsHandlers();
    setupReportHandlers();
    setupFileUploads();
    
    // Load Settings, Users list, and Feed at start
    loadSettings();
    loadUsersList();
    loadFeed();
    refreshData();
});

function setupDateTime() {
    const today = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    doc.liveDate.innerText = today.toLocaleDateString('en-US', options);
    
    // Default Dates
    doc.invDate.value = today.toISOString().split('T')[0];
    doc.ledgerPayDate.value = today.toISOString().split('T')[0];
    
    generateInvoiceNumber();
}

function generateInvoiceNumber() {
    const prefix = "INV-";
    const rand = Math.floor(1000 + Math.random() * 9000);
    doc.invNumber.value = `${prefix}${rand}`;
}

// --- CURRENCY FORMATTER ---
function fmtMoney(amount) {
    return "Rs " + parseFloat(amount).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// --- TOAST NOTIFICATIONS ---
function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span class="material-symbols-rounded">
            ${type === "success" ? "check_circle" : "error"}
        </span>
        <span>${message}</span>
    `;
    doc.toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = "0";
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- API FETCH HELPER ---
async function apiCall(endpoint, method = "GET", body = null) {
    const config = {
        method,
        headers: {
            "Content-Type": "application/json"
        }
    };
    if (body) {
        config.body = JSON.stringify(body);
    }
    
    try {
        const response = await fetch(`${API_URL}${endpoint}`, config);
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.detail || "API Request Failed");
        }
        return data;
    } catch (err) {
        showToast(err.message, "danger");
        throw err;
    }
}

async function refreshData() {
    try {
        state.clients = await apiCall("/api/clients");
        state.products = await apiCall("/api/products");
        state.invoices = await apiCall("/api/invoices");
        
        renderClientsGrid();
        renderProductsTable();
        populateReportClientsDropdown();
    } catch (err) {
        console.error("Error refreshing data:", err);
    }
}

// --- TAB SWITCHING ---
function setupTabSwitching() {
    doc.tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            doc.tabs.forEach(t => t.classList.remove("active"));
            doc.tabPanels.forEach(p => p.classList.remove("active"));
            
            tab.classList.add("active");
            const activeTabId = tab.getAttribute("data-tab");
            document.getElementById(activeTabId).classList.add("active");
            
            if (activeTabId === "feed-tab") {
                doc.tabTitle.innerText = "Home Feed";
                doc.tabSubtitle.innerText = "Latest actions and timeline updates";
                loadFeed();
            } else if (activeTabId === "dashboard-tab") {
                doc.tabTitle.innerText = "BI Analytics Dashboard";
                doc.tabSubtitle.innerText = "Financial highlights and category stats graphics";
                loadDashboardStats();
            } else if (activeTabId === "clients-tab") {
                doc.tabTitle.innerText = "Clients Ledger Book";
                doc.tabSubtitle.innerText = "Monitor client accounts, balances, and statements";
                doc.clientLedgerView.style.display = "none";
                doc.clientsListView.style.display = "block";
                refreshData();
            } else if (activeTabId === "inventory-tab") {
                doc.tabTitle.innerText = "Inventory Products Registry";
                doc.tabSubtitle.innerText = "Manage cookware product catalog and update stock";
                refreshData();
            } else if (activeTabId === "reports-tab") {
                doc.tabTitle.innerText = "Statements Report Generator";
                doc.tabSubtitle.innerText = "Filter custom dates and export print reports";
                doc.reportOutputView.style.display = "none";
                refreshData();
            } else if (activeTabId === "settings-tab") {
                doc.tabTitle.innerText = "Business Configuration & Settings";
                doc.tabSubtitle.innerText = "Modify profile settings and manage staff accounts";
                loadUsersList();
                refreshData();
            }
        });
    });
}

// --- MODAL EVENT HANDLERS ---
function setupModalHandlers() {
    doc.btnClientModal.addEventListener("click", () => {
        doc.formClient.reset();
        doc.modalClient.classList.add("active");
    });
    doc.btnProductModal.addEventListener("click", () => {
        doc.formProduct.reset();
        doc.modalProduct.classList.add("active");
    });
    
    doc.btnCloseModals.forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            doc.modalClient.classList.remove("active");
            doc.modalProduct.classList.remove("active");
            doc.modalStock.classList.remove("active");
            doc.modalBilling.classList.remove("active");
            doc.modalPayment.classList.remove("active");
        });
    });
}

// --- UPLOAD HANDLERS ---
function setupFileUploads() {
    doc.billProofFile.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        doc.billProofStatus.innerText = "Uploading proof image...";
        const formData = new FormData();
        formData.append("file", file);
        
        try {
            const response = await fetch(`${API_URL}/api/upload`, {
                method: "POST",
                body: formData
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.detail || "Upload failed");
            
            doc.billProofPath.value = data.file_path;
            doc.billProofStatus.innerHTML = `<span class="text-success">Proof uploaded!</span>`;
            showToast("Invoice proof image uploaded successfully");
        } catch (err) {
            doc.billProofStatus.innerHTML = `<span class="text-danger">Upload failed: ${err.message}</span>`;
            showToast(err.message, "danger");
        }
    });

    doc.payProofFile.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        doc.payProofStatus.innerText = "Uploading proof image...";
        const formData = new FormData();
        formData.append("file", file);
        
        try {
            const response = await fetch(`${API_URL}/api/upload`, {
                method: "POST",
                body: formData
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.detail || "Upload failed");
            
            doc.payProofPath.value = data.file_path;
            doc.payProofStatus.innerHTML = `<span class="text-success">Proof uploaded!</span>`;
            showToast("Payment proof uploaded successfully");
        } catch (err) {
            doc.payProofStatus.innerHTML = `<span class="text-danger">Upload failed: ${err.message}</span>`;
            showToast(err.message, "danger");
        }
    });
}

// --- SETTINGS & USER PROFILE HANDLERS ---
async function loadSettings() {
    try {
        state.settings = await apiCall("/api/settings");
        doc.sidebarBusinessName.innerText = state.settings.business_name;
        doc.settingsBusinessName.value = state.settings.business_name;
        doc.settingsPhone.value = state.settings.phone || "";
        doc.settingsAddress.value = state.settings.address || "";
        
        // Update Print Header Banners
        document.querySelectorAll(".print-biz-name").forEach(el => el.innerText = state.settings.business_name);
        document.querySelectorAll(".print-biz-contact").forEach(el => {
            el.innerText = `Phone: ${state.settings.phone || '-'} | Address: ${state.settings.address || '-'}`;
        });
    } catch (err) {
        console.error("Failed to load settings:", err);
    }
}

async function loadUsersList() {
    try {
        const users = await apiCall("/api/users");
        doc.usersTbody.innerHTML = users.map(u => `
            <tr>
                <td style="font-weight:600;">${u.name}</td>
                <td><code>${u.username}</code></td>
                <td><span class="badge ${u.role === 'admin' ? 'badge-invoice' : 'badge-payment'}">${u.role}</span></td>
            </tr>
        `).join("");
    } catch (err) {
        console.error("Failed to load users:", err);
    }
}

function setupSettingsHandlers() {
    doc.formSettings.addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
            business_name: doc.settingsBusinessName.value.trim(),
            phone: doc.settingsPhone.value.trim() || null,
            address: doc.settingsAddress.value.trim() || null
        };
        
        try {
            await apiCall("/api/settings", "POST", payload);
            showToast("Settings updated successfully");
            await loadSettings();
        } catch (err) {
            console.error("Update settings failed:", err);
        }
    });

    doc.formChangePassword.addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
            old_password: doc.pwdOld.value,
            new_password: doc.pwdNew.value
        };
        try {
            await apiCall("/api/users/change-password", "POST", payload);
            showToast("Password updated successfully");
            doc.formChangePassword.reset();
        } catch (err) {
            console.error("Password update failed:", err);
        }
    });

    doc.formCreateStaff.addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
            name: doc.staffName.value.trim(),
            username: doc.staffUsername.value.trim(),
            password: doc.staffPwd.value,
            role: "staff"
        };
        try {
            await apiCall("/api/users", "POST", payload);
            showToast("Staff account created successfully");
            doc.formCreateStaff.reset();
            await loadUsersList();
        } catch (err) {
            console.error("Create staff failed:", err);
        }
    });
}

// --- HOME FEED TIMELINE ---
async function loadFeed() {
    try {
        state.feed = await apiCall("/api/feed");
        if (state.feed.length === 0) {
            doc.feedTimeline.innerHTML = `
                <div style="text-align:center; padding: 40px; color:var(--text-secondary);">
                    <span class="material-symbols-rounded" style="font-size:48px;">feed</span>
                    <p style="margin-top:10px;">No business activity recorded yet.</p>
                </div>
            `;
            return;
        }

        doc.feedTimeline.innerHTML = state.feed.map(item => `
            <div class="timeline-item">
                <div class="timeline-marker ${item.category}"></div>
                <div class="timeline-content">
                    <div class="timeline-meta">
                        <span class="badge ${
                            item.category === 'invoice' ? 'badge-invoice' : 
                            item.category === 'payment' ? 'badge-payment' : 'badge-weight'
                        }">
                            ${item.category}
                        </span>
                        <span class="timeline-time">${item.timestamp}</span>
                    </div>
                    <div class="timeline-text">${item.text}</div>
                </div>
            </div>
        `).join("");
    } catch (err) {
        console.error("Error loading feed:", err);
    }
}

// --- BI DASHBOARD ---
async function loadDashboardStats() {
    try {
        state.dashboard = await apiCall("/api/dashboard-stats");
        const stats = state.dashboard;
        
        doc.dashOutstanding.innerText = fmtMoney(stats.total_outstanding);
        doc.dashReceived.innerText = fmtMoney(stats.total_received);
        doc.dashClientsCount.innerText = stats.total_active_clients;
        doc.dashStockAlerts.innerText = stats.low_stock_count;
        
        renderDashboardCharts(stats);
    } catch (err) {
        console.error("Error loading dashboard stats:", err);
    }
}

function renderDashboardCharts(stats) {
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#9ca3af',
                    font: { family: 'Outfit', size: 12 }
                }
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(255, 255, 255, 0.05)' },
                ticks: { color: '#9ca3af', font: { family: 'Outfit' } }
            },
            y: {
                grid: { color: 'rgba(255, 255, 255, 0.05)' },
                ticks: { color: '#9ca3af', font: { family: 'Outfit' } }
            }
        }
    };

    if (salesChartInstance) salesChartInstance.destroy();
    if (categoriesChartInstance) categoriesChartInstance.destroy();

    const ctxSales = document.getElementById("chart-sales").getContext("2d");
    salesChartInstance = new Chart(ctxSales, {
        type: 'line',
        data: {
            labels: stats.sales_chart.labels,
            datasets: [{
                label: 'Sales Revenue (Rs)',
                data: stats.sales_chart.data,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.3,
                borderWidth: 3
            }]
        },
        options: chartOptions
    });

    const ctxCat = document.getElementById("chart-categories").getContext("2d");
    categoriesChartInstance = new Chart(ctxCat, {
        type: 'doughnut',
        data: {
            labels: stats.category_chart.labels,
            datasets: [{
                data: stats.category_chart.data,
                backgroundColor: ['#3b82f6', '#10b981'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#9ca3af', font: { family: 'Outfit' } }
                }
            }
        }
    });
}

// --- CLIENT CARDS ---
function setupClientHandlers() {
    doc.formClient.addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
            name: document.getElementById("client-name").value,
            phone: document.getElementById("client-phone").value || null,
            address: document.getElementById("client-address").value || null,
            opening_balance: parseFloat(document.getElementById("client-opening-balance").value) || 0.0
        };
        
        try {
            await apiCall("/api/clients", "POST", payload);
            showToast("Client added successfully");
            doc.modalClient.classList.remove("active");
            doc.formClient.reset();
            await refreshData();
        } catch (err) {
            console.error("Error creating client:", err);
        }
    });

    doc.searchClients.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase();
        renderClientsGrid(query);
    });

    // Back to clients list view
    doc.btnBackToClients.addEventListener("click", () => {
        doc.clientLedgerView.style.display = "none";
        doc.clientsListView.style.display = "block";
    });
}

function renderClientsGrid(searchQuery = "") {
    const filtered = state.clients.filter(c => 
        c.name.toLowerCase().includes(searchQuery) || 
        (c.phone && c.phone.toLowerCase().includes(searchQuery))
    );
    
    if (filtered.length === 0) {
        doc.clientsCardsContainer.innerHTML = `
            <div style="grid-column: 1/-1; text-align:center; padding: 40px; color:var(--text-secondary);">
                <p>No clients match your search...</p>
            </div>
        `;
        return;
    }

    doc.clientsCardsContainer.innerHTML = filtered.map(c => {
        const lastBillStr = c.last_bill_date 
            ? `${c.last_bill_date} (${fmtMoney(c.last_bill_amount)})`
            : '<span class="text-secondary">No bills generated</span>';
            
        return `
            <div class="client-card" onclick="viewLedger(${c.id})">
                <div class="client-card-header">
                    <h3>${c.name}</h3>
                    <p class="client-card-address">${c.address || 'No Address'}</p>
                </div>
                <div class="client-card-stats">
                    <div class="client-stat-row">
                        <span>Phone:</span>
                        <span class="val">${c.phone || '-'}</span>
                    </div>
                    <div class="client-stat-row">
                        <span>Last Invoice:</span>
                        <span class="val" style="font-size:11px;">${lastBillStr}</span>
                    </div>
                </div>
                <div class="client-card-footer">
                    <div class="client-card-balance">
                        <span>Outstanding Balance</span>
                        <div class="balance-val ${c.current_balance > 0 ? 'text-danger' : 'text-success'}">
                            ${fmtMoney(c.current_balance)}
                        </div>
                    </div>
                    <button class="btn btn-secondary btn-xs" style="padding: 8px;">
                        <span class="material-symbols-rounded" style="font-size:18px;">receipt_long</span>
                    </button>
                </div>
            </div>
        `;
    }).join("");
}

// --- CLIENT LEDGER TABLE GENERATOR (WITH FRONTEND PAGINATION & EDIT/DELETE) ---
async function viewLedger(clientId) {
    try {
        state.activeClientId = clientId;
        const client = state.clients.find(c => c.id === clientId);
        if (!client) return;

        doc.ledgerClientName.innerText = client.name;
        doc.ledgerClientDetails.innerText = `Address: ${client.address || '-'} | Phone: ${client.phone || '-'}`;
        
        doc.clientsListView.style.display = "none";
        doc.clientLedgerView.style.display = "block";

        const entries = await apiCall(`/api/clients/${clientId}/ledger`);
        state.activeLedgerEntries = entries;
        state.ledgerPage = 1; // Reset to page 1

        let opBalance = parseFloat(client.opening_balance);
        let totalDebit = 0;
        let totalCredit = 0;
        
        entries.forEach(e => {
            totalDebit += e.debit;
            totalCredit += e.credit;
        });
        
        doc.ledgerOpBal.innerText = fmtMoney(opBalance);
        doc.ledgerTotalDebit.innerText = fmtMoney(totalDebit);
        doc.ledgerTotalCredit.innerText = fmtMoney(totalCredit);
        doc.ledgerCurrentBal.innerText = fmtMoney(client.current_balance);
        
        if (client.current_balance > 0) {
            doc.ledgerCurrentBal.className = "metric-val text-danger";
        } else {
            doc.ledgerCurrentBal.className = "metric-val text-success";
        }

        renderLedgerTable();
        
    } catch (err) {
        console.error("Failed to load ledger:", err);
    }
}

function renderLedgerTable() {
    const entries = state.activeLedgerEntries;
    const limit = state.ledgerLimit;
    const page = state.ledgerPage;
    
    const startIndex = (page - 1) * limit;
    const endIndex = Math.min(startIndex + limit, entries.length);
    const paginatedEntries = entries.slice(startIndex, endIndex);

    // Update Pagination info
    doc.ledgerPaginationInfo.innerText = `Showing ${entries.length === 0 ? 0 : startIndex + 1}-${endIndex} of ${entries.length} entries`;
    
    // Enable/Disable Prev Next
    doc.btnLedgerPrev.disabled = page === 1;
    doc.btnLedgerNext.disabled = endIndex >= entries.length;

    // Sum details for the displayed page
    let pageDebit = 0;
    let pageCredit = 0;

    if (paginatedEntries.length === 0) {
        doc.ledgerTbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center; padding: 30px; color:var(--text-secondary);">
                    No entries logged in this client's ledger.
                </td>
            </tr>
        `;
        doc.ledgerTfoot.innerHTML = "";
        return;
    }

    doc.ledgerTbody.innerHTML = paginatedEntries.map(e => {
        pageDebit += e.debit;
        pageCredit += e.credit;

        const proofLink = e.image_proof 
            ? `<a href="${e.image_proof}" target="_blank" class="btn btn-secondary btn-xs" style="padding:4px;"><span class="material-symbols-rounded" style="font-size:16px;">image</span></a>`
            : '<span class="text-secondary">-</span>';

        // itemized listing html
        let itemsHtml = "";
        if (e.items && e.items.length > 0) {
            itemsHtml = `<ul class="ledger-item-list">` + e.items.map(it => {
                const wStr = it.total_weight ? ` (${it.total_weight} KG)` : "";
                return `
                    <li>
                        <span>• ${it.product_name}</span>
                        <span class="item-spec">${it.qty} pcs${wStr} @ Rs ${it.rate.toFixed(2)} = Rs ${it.line_total.toLocaleString()}</span>
                    </li>
                `;
            }).join("") + `</ul>`;
        }

        // Action buttons
        let actionsHtml = "";
        if (e.description !== "Opening Balance") {
            actionsHtml = `
                <div class="row-actions">
                    <button class="btn btn-secondary btn-xs" onclick="editLedgerEntry(${e.id}, '${e.transaction_type}', ${e.reference_id})" title="Edit Entry">
                        <span class="material-symbols-rounded" style="font-size:14px;">edit</span>
                    </button>
                    <button class="btn btn-danger btn-xs" onclick="deleteLedgerEntry(${e.id})" title="Delete Entry">
                        <span class="material-symbols-rounded" style="font-size:14px;">delete</span>
                    </button>
                </div>
            `;
        } else {
            actionsHtml = `<span class="text-secondary">-</span>`;
        }

        return `
            <tr>
                <td>${e.transaction_date}</td>
                <td>
                    <span class="badge ${e.transaction_type === 'sales_invoice' ? 'badge-invoice' : 'badge-payment'}">
                        ${e.transaction_type === 'sales_invoice' ? 'sales' : 'payment'}
                    </span>
                </td>
                <td>
                    <div style="font-weight:600;">${e.description}</div>
                    ${itemsHtml}
                </td>
                <td class="text-right">${e.debit > 0 ? fmtMoney(e.debit) : '<span class="text-secondary">-</span>'}</td>
                <td class="text-right">${e.credit > 0 ? fmtMoney(e.credit) : '<span class="text-secondary">-</span>'}</td>
                <td class="text-right" style="font-weight: 600;">${fmtMoney(e.running_balance)}</td>
                <td class="text-center">${proofLink}</td>
                <td class="text-center">${actionsHtml}</td>
            </tr>
        `;
    }).join("");

    // Calculate footer balance change on page
    const pageBalanceChange = pageDebit - pageCredit;

    doc.ledgerTfoot.innerHTML = `
        <tr style="font-weight: 700; background-color: rgba(255,255,255,0.02); border-top:2px solid var(--border-color);">
            <td colspan="3">Current Page Total Summary</td>
            <td class="text-right text-danger">${fmtMoney(pageDebit)}</td>
            <td class="text-right text-success">${fmtMoney(pageCredit)}</td>
            <td class="text-right ${pageBalanceChange >= 0 ? 'text-danger' : 'text-success'}">
                ${fmtMoney(pageBalanceChange)}
            </td>
            <td></td>
            <td></td>
        </tr>
    `;
}

// Pagination Button Handlers
doc.btnLedgerPrev.addEventListener("click", () => {
    if (state.ledgerPage > 1) {
        state.ledgerPage--;
        renderLedgerTable();
    }
});

doc.btnLedgerNext.addEventListener("click", () => {
    if (state.ledgerPage * state.ledgerLimit < state.activeLedgerEntries.length) {
        state.ledgerPage++;
        renderLedgerTable();
    }
});

// Setup Print Ledger button action (Clean target printing!)
doc.btnPrintLedger.addEventListener("click", () => {
    document.querySelectorAll(".print-biz-name").forEach(el => el.innerText = state.settings.business_name);
    document.querySelectorAll(".print-biz-contact").forEach(el => {
        el.innerText = `Phone: ${state.settings.phone || '-'} | Address: ${state.settings.address || '-'}`;
    });
    
    // Inject print-active class to prevent overlay overlaps
    doc.clientLedgerView.classList.add("print-active");
    window.print();
    doc.clientLedgerView.classList.remove("print-active");
});

// --- EDIT & DELETE ENTRY TRIGGERS ---
async function deleteLedgerEntry(id) {
    if (!confirm("Are you sure you want to delete this transaction?\nWarning: This will rollback client balance and stock quantities atomically!")) return;
    
    try {
        await apiCall(`/api/ledger/${id}`, "DELETE");
        showToast("Transaction deleted successfully");
        await refreshData();
        viewLedger(state.activeClientId);
    } catch (err) {
        console.error("Delete failed:", err);
    }
}

async function editLedgerEntry(ledgerId, type, referenceId) {
    if (type === "sales_invoice") {
        // Load invoice details for edit mode
        try {
            const invoice = await apiCall(`/api/invoices/${referenceId}`);
            
            doc.billingModalTitle.innerText = `Edit Invoice #${invoice.invoice_number}`;
            doc.editInvoiceId.value = invoice.id;
            doc.invNumber.value = invoice.invoice_number;
            doc.invNumber.disabled = true; // Lock invoice number during edits
            doc.invDate.value = invoice.invoice_date;
            doc.invReceived.value = invoice.received_amount;
            doc.billProofPath.value = invoice.image_proof || "";
            doc.billProofStatus.innerText = invoice.image_proof ? "Previous proof saved" : "";
            doc.billClientDisplay.innerText = invoice.client_name;

            // Load Items
            doc.itemsTbody.innerHTML = "";
            invoice.items.forEach(item => {
                addInvoiceItemRowWithData(item);
            });
            
            calculateInvoiceTotals();
            doc.modalBilling.classList.add("active");
            
        } catch (err) {
            console.error("Fetch invoice for edit failed:", err);
        }
    } else if (type === "payment_received") {
        // Load standalone payment details for edit mode
        const entry = state.activeLedgerEntries.find(e => e.id === ledgerId);
        if (!entry) return;
        
        doc.paymentModalTitle.innerText = "Edit Payment Receipt";
        doc.editPaymentLedgerId.value = ledgerId;
        doc.ledgerPayClientId.value = entry.client_id;
        doc.ledgerPayDate.value = entry.transaction_date;
        doc.ledgerPayAmount.value = entry.credit;
        doc.ledgerPayDesc.value = entry.description;
        doc.payProofPath.value = entry.image_proof || "";
        doc.payProofStatus.innerText = entry.image_proof ? "Previous proof saved" : "";
        doc.payClientDisplay.innerText = doc.ledgerClientName.innerText;
        
        doc.modalPayment.classList.add("active");
    }
}

// Dynamic item row filler for edit invoice mode
function addInvoiceItemRowWithData(itemData) {
    const row = document.createElement("tr");
    row.className = "billing-row";
    
    const productOptions = state.products.map(p => {
        const isSelected = p.id === itemData.product_id ? "selected" : "";
        return `<option value="${p.id}" data-type="${p.billing_type}" data-rate="${p.default_rate}" data-stock="${p.stock_quantity}" ${isSelected}>${p.name} (${p.item_code})</option>`;
    }).join("");
    
    const isWeight = itemData.total_weight !== null;
    
    row.innerHTML = `
        <td>
            <select class="row-product" required>
                ${productOptions}
            </select>
        </td>
        <td>
            <span class="badge ${isWeight ? 'badge-weight' : 'badge-piece'} row-type-badge">${isWeight ? 'weight' : 'piece'}</span>
        </td>
        <td>
            <input type="number" class="row-qty" value="${itemData.qty}" min="1" step="1">
            <small class="help-text row-stock-text" style="display:block; font-size:10px; color:var(--text-secondary);"></small>
        </td>
        <td>
            <input type="number" class="row-weight" placeholder="KG" step="0.001" value="${itemData.total_weight || ''}" ${isWeight ? '' : 'disabled'}>
        </td>
        <td>
            <input type="number" class="row-rate" value="${itemData.rate.toFixed(2)}" min="0" step="0.01">
        </td>
        <td style="font-weight: 700;" class="row-total" data-raw-total="${itemData.line_total}">
            ${fmtMoney(itemData.line_total)}
        </td>
        <td>
            <button class="btn btn-danger btn-icon-only btn-xs btn-delete-row" title="Delete Row">
                <span class="material-symbols-rounded">delete</span>
            </button>
        </td>
    `;
    
    const prodSelect = row.querySelector(".row-product");
    const qtyInput = row.querySelector(".row-qty");
    const weightInput = row.querySelector(".row-weight");
    const rateInput = row.querySelector(".row-rate");
    const btnDelete = row.querySelector(".btn-delete-row");
    const stockText = row.querySelector(".row-stock-text");

    // Show initial stock left info
    const selectedOpt = prodSelect.options[prodSelect.selectedIndex];
    if (selectedOpt) {
        stockText.innerText = `Stock: ${parseFloat(selectedOpt.getAttribute("data-stock"))} left`;
    }
    
    prodSelect.addEventListener("change", () => {
        const selectedOption = prodSelect.options[prodSelect.selectedIndex];
        if (!selectedOption.value) {
            row.querySelector(".row-type-badge").innerText = "-";
            rateInput.value = "0.00";
            weightInput.disabled = true;
            weightInput.value = "";
            stockText.innerText = "";
            calculateRowTotal(row);
            return;
        }
        
        const type = selectedOption.getAttribute("data-type");
        const defaultRate = parseFloat(selectedOption.getAttribute("data-rate"));
        const stockLeft = parseFloat(selectedOption.getAttribute("data-stock"));
        
        stockText.innerText = `Stock: ${stockLeft} left`;
        
        const badge = row.querySelector(".row-type-badge");
        badge.innerText = type;
        badge.className = `badge ${type === 'weight' ? 'badge-weight' : 'badge-piece'} row-type-badge`;
        
        rateInput.value = defaultRate.toFixed(2);
        
        if (type === "weight") {
            weightInput.disabled = false;
            weightInput.placeholder = "KG";
        } else {
            weightInput.disabled = true;
            weightInput.value = "";
            weightInput.placeholder = "-";
        }
        
        calculateRowTotal(row);
    });
    
    [qtyInput, weightInput, rateInput].forEach(inp => {
        inp.addEventListener("input", () => calculateRowTotal(row));
    });
    
    btnDelete.addEventListener("click", () => {
        row.remove();
        calculateInvoiceTotals();
        if (doc.itemsTbody.children.length === 0) {
            addInvoiceItemRow();
        }
    });
    
    doc.itemsTbody.appendChild(row);
}

// --- DEDICATED BILLING MEMO POP-UP CONTROLLERS ---
function setupBillingEventHandlers() {
    doc.btnOpenBillingModal.addEventListener("click", () => {
        const client = state.clients.find(c => c.id === state.activeClientId);
        if (!client) return;
        
        doc.billingModalTitle.innerText = "Create Wholesale Invoice";
        doc.editInvoiceId.value = "";
        doc.invNumber.disabled = false; // Enable billing number field for new invoices
        doc.billClientDisplay.innerText = client.name;
        
        // Reset form image proof paths
        doc.billProofFile.value = "";
        doc.billProofPath.value = "";
        doc.billProofStatus.innerText = "";
        
        resetInvoiceForm();
        doc.modalBilling.classList.add("active");
    });

    doc.btnAddRow.addEventListener("click", () => addInvoiceItemRow());
    doc.invReceived.addEventListener("input", () => calculateInvoiceTotals());
    
    doc.btnSaveInvoice.addEventListener("click", async () => {
        const saved = await saveBillingInvoice();
        if (saved) {
            doc.modalBilling.classList.remove("active");
            await refreshData();
            viewLedger(state.activeClientId);
        }
    });

    doc.btnPrintInvoice.addEventListener("click", async () => {
        const saved = await saveBillingInvoice();
        if (saved) {
            // Set Print headers
            document.querySelectorAll(".print-biz-name").forEach(el => el.innerText = state.settings.business_name);
            document.querySelectorAll(".print-biz-contact").forEach(el => {
                el.innerText = `Phone: ${state.settings.phone || '-'} | Address: ${state.settings.address || '-'}`;
            });
            
            // Clean target print
            doc.modalBilling.classList.add("print-active");
            window.print();
            doc.modalBilling.classList.remove("print-active");
            
            doc.modalBilling.classList.remove("active");
            await refreshData();
            viewLedger(state.activeClientId);
        }
    });
}

async function saveBillingInvoice() {
    const invoiceNum = doc.invNumber.value.trim();
    if (!invoiceNum) {
        showToast("Please enter invoice number", "danger");
        return false;
    }
    
    const rows = doc.itemsTbody.querySelectorAll(".billing-row");
    const items = [];
    let valid = true;
    
    rows.forEach((row, idx) => {
        const prodSelect = row.querySelector(".row-product");
        const prodId = parseInt(prodSelect.value);
        if (!prodId) return;
        
        const qtyInput = row.querySelector(".row-qty");
        const qty = parseFloat(qtyInput.value);
        if (isNaN(qty) || qty <= 0) {
            showToast(`Row ${idx+1}: Qty must be greater than 0`, "danger");
            valid = false;
            return;
        }
        
        const weightInput = row.querySelector(".row-weight");
        const isWeightBased = !weightInput.disabled;
        let totalWeight = null;
        if (isWeightBased) {
            totalWeight = parseFloat(weightInput.value);
            if (isNaN(totalWeight) || totalWeight <= 0) {
                showToast(`Row ${idx+1}: Weight is required for weight-based items`, "danger");
                valid = false;
                return;
            }
        }
        
        const rateInput = row.querySelector(".row-rate");
        const rate = parseFloat(rateInput.value);
        if (isNaN(rate) || rate < 0) {
            showToast(`Row ${idx+1}: Rate is invalid`, "danger");
            valid = false;
            return;
        }
        
        items.push({
            product_id: prodId,
            qty: qty,
            total_weight: totalWeight,
            rate: rate
        });
    });
    
    if (!valid) return false;
    if (items.length === 0) {
        showToast("Invoice must contain at least one item", "danger");
        return false;
    }
    
    const payload = {
        client_id: state.activeClientId,
        invoice_number: invoiceNum,
        invoice_date: doc.invDate.value || null,
        items: items,
        received_amount: parseFloat(doc.invReceived.value) || 0.0,
        image_proof: doc.billProofPath.value || null
    };

    const isEdit = doc.editInvoiceId.value !== "";
    const endpoint = isEdit ? `/api/invoices/${doc.editInvoiceId.value}` : "/api/invoices";
    const method = isEdit ? "PUT" : "POST";
    
    try {
        const res = await apiCall(endpoint, method, payload);
        showToast(res.message || "Invoice saved successfully");
        return true;
    } catch (err) {
        console.error("Save invoice failed:", err);
        return false;
    }
}

function addInvoiceItemRow() {
    const row = document.createElement("tr");
    row.className = "billing-row";
    
    const productOptions = state.products.map(p => 
        `<option value="${p.id}" data-type="${p.billing_type}" data-rate="${p.default_rate}" data-stock="${p.stock_quantity}">${p.name} (${p.item_code})</option>`
    ).join("");
    
    row.innerHTML = `
        <td>
            <select class="row-product" required>
                <option value="">-- Choose Product --</option>
                ${productOptions}
            </select>
        </td>
        <td>
            <span class="badge badge-piece row-type-badge">-</span>
        </td>
        <td>
            <input type="number" class="row-qty" value="1" min="1" step="1">
            <small class="help-text row-stock-text" style="display:block; font-size:10px; color:var(--text-secondary);"></small>
        </td>
        <td>
            <input type="number" class="row-weight" placeholder="KG" step="0.001" disabled>
        </td>
        <td>
            <input type="number" class="row-rate" value="0.00" min="0" step="0.01">
        </td>
        <td style="font-weight: 700;" class="row-total">
            Rs 0.00
        </td>
        <td>
            <button class="btn btn-danger btn-icon-only btn-xs btn-delete-row" title="Delete Row">
                <span class="material-symbols-rounded">delete</span>
            </button>
        </td>
    `;
    
    const prodSelect = row.querySelector(".row-product");
    const qtyInput = row.querySelector(".row-qty");
    const weightInput = row.querySelector(".row-weight");
    const rateInput = row.querySelector(".row-rate");
    const btnDelete = row.querySelector(".btn-delete-row");
    const stockText = row.querySelector(".row-stock-text");
    
    prodSelect.addEventListener("change", () => {
        const selectedOption = prodSelect.options[prodSelect.selectedIndex];
        if (!selectedOption.value) {
            row.querySelector(".row-type-badge").innerText = "-";
            rateInput.value = "0.00";
            weightInput.disabled = true;
            weightInput.value = "";
            stockText.innerText = "";
            calculateRowTotal(row);
            return;
        }
        
        const type = selectedOption.getAttribute("data-type");
        const defaultRate = parseFloat(selectedOption.getAttribute("data-rate"));
        const stockLeft = parseFloat(selectedOption.getAttribute("data-stock"));
        
        stockText.innerText = `Stock: ${stockLeft} left`;
        
        const badge = row.querySelector(".row-type-badge");
        badge.innerText = type;
        badge.className = `badge ${type === 'weight' ? 'badge-weight' : 'badge-piece'} row-type-badge`;
        
        rateInput.value = defaultRate.toFixed(2);
        
        if (type === "weight") {
            weightInput.disabled = false;
            weightInput.placeholder = "KG";
        } else {
            weightInput.disabled = true;
            weightInput.value = "";
            weightInput.placeholder = "-";
        }
        
        calculateRowTotal(row);
    });
    
    [qtyInput, weightInput, rateInput].forEach(inp => {
        inp.addEventListener("input", () => calculateRowTotal(row));
    });
    
    btnDelete.addEventListener("click", () => {
        row.remove();
        calculateInvoiceTotals();
        if (doc.itemsTbody.children.length === 0) {
            addInvoiceItemRow();
        }
    });
    
    doc.itemsTbody.appendChild(row);
}

function calculateRowTotal(row) {
    const prodSelect = row.querySelector(".row-product");
    const qtyInput = row.querySelector(".row-qty");
    const weightInput = row.querySelector(".row-weight");
    const rateInput = row.querySelector(".row-rate");
    const totalCell = row.querySelector(".row-total");
    
    const selectedOption = prodSelect.options[prodSelect.selectedIndex];
    if (!selectedOption || !selectedOption.value) {
        totalCell.innerText = "Rs 0.00";
        return;
    }
    
    const type = selectedOption.getAttribute("data-type");
    const qty = parseFloat(qtyInput.value) || 0;
    const rate = parseFloat(rateInput.value) || 0;
    
    let total = 0;
    if (type === "weight") {
        const weight = parseFloat(weightInput.value) || 0;
        total = weight * rate;
    } else {
        total = qty * rate;
    }
    
    totalCell.innerText = fmtMoney(total);
    totalCell.setAttribute("data-raw-total", total);
    
    calculateInvoiceTotals();
}

function calculateInvoiceTotals() {
    const rows = doc.itemsTbody.querySelectorAll(".billing-row");
    let subtotal = 0;
    
    rows.forEach(row => {
        const totalCell = row.querySelector(".row-total");
        const val = parseFloat(totalCell.getAttribute("data-raw-total")) || 0;
        subtotal += val;
    });
    
    const received = parseFloat(doc.invReceived.value) || 0;
    const balance = subtotal - received;
    
    doc.summarySubtotal.innerText = fmtMoney(subtotal);
    doc.summaryBalance.innerText = fmtMoney(balance);
    
    if (balance > 0) {
        doc.summaryBalance.className = "amount text-danger";
    } else {
        doc.summaryBalance.className = "amount text-success";
    }
}

function resetInvoiceForm() {
    doc.itemsTbody.innerHTML = "";
    doc.invReceived.value = "0";
    generateInvoiceNumber();
    addInvoiceItemRow();
    calculateInvoiceTotals();
}

// --- INVENTORY PRODUCT REGISTRY TABLE & STOCK UPDATE ---
function setupStockHandlers() {
    doc.formStock.addEventListener("submit", async (e) => {
        e.preventDefault();
        const prodId = doc.stockProductId.value;
        const payload = {
            quantity: parseFloat(doc.stockQtyAdd.value)
        };
        
        try {
            await apiCall(`/api/products/${prodId}/add-stock`, "POST", payload);
            showToast("Inventory stock updated successfully");
            doc.modalStock.classList.remove("active");
            await refreshData();
        } catch (err) {
            console.error("Restock failed:", err);
        }
    });

    doc.searchProducts.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase();
        renderProductsTable(query);
    });
}

function openRestockModal(prodId, prodName) {
    doc.stockProductId.value = prodId;
    doc.stockProductTitle.innerText = `Product: ${prodName}`;
    doc.stockQtyAdd.value = "";
    doc.modalStock.classList.add("active");
}

function setupProductHandlers() {
    doc.formProduct.addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
            name: document.getElementById("product-name").value,
            item_code: document.getElementById("product-code").value,
            billing_type: document.getElementById("product-billing-type").value,
            default_rate: parseFloat(document.getElementById("product-rate").value) || 0.0
        };
        
        try {
            await apiCall("/api/products", "POST", payload);
            showToast("Product saved successfully");
            doc.modalProduct.classList.remove("active");
            doc.formProduct.reset();
            await refreshData();
        } catch (err) {
            console.error("Error creating product:", err);
        }
    });
}

function renderProductsTable(searchQuery = "") {
    const filtered = state.products.filter(p => 
        p.name.toLowerCase().includes(searchQuery) || 
        p.item_code.toLowerCase().includes(searchQuery)
    );
    
    doc.productsTbody.innerHTML = filtered.map(p => {
        let stockBadge = "";
        const stockVal = parseFloat(p.stock_quantity);
        if (stockVal <= 0) {
            stockBadge = `<span class="badge badge-stock-out">Out of Stock (0)</span>`;
        } else if (stockVal < 10) {
            stockBadge = `<span class="badge badge-stock-low">Low Stock (${stockVal})</span>`;
        } else {
            stockBadge = `<span class="badge badge-stock-in">${stockVal} Pcs</span>`;
        }
        
        return `
            <tr>
                <td style="font-weight:600;">${p.name}</td>
                <td><code>${p.item_code}</code></td>
                <td>
                    <span class="badge ${p.billing_type === 'weight' ? 'badge-weight' : 'badge-piece'}">
                        ${p.billing_type}
                    </span>
                </td>
                <td class="text-right">${fmtMoney(p.default_rate)}</td>
                <td class="text-center">${stockBadge}</td>
                <td>
                    <div class="row-actions">
                        <button class="btn btn-secondary btn-xs btn-warning" onclick="openRestockModal(${p.id}, '${p.name}')">
                            <span class="material-symbols-rounded" style="font-size:16px;">add_box</span>
                            Restock
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join("");
}

// --- PAYMENTS HANDLERS (SUPPORT DIRECT RECORD / DIRECT EDIT) ---
setupPaymentHandlers();
function setupPaymentHandlers() {
    doc.btnOpenPaymentModal.addEventListener("click", () => {
        const client = state.clients.find(c => c.id === state.activeClientId);
        if (!client) return;

        doc.paymentModalTitle.innerText = "Record Payment Receipt";
        doc.editPaymentLedgerId.value = "";
        doc.ledgerPayClientId.value = client.id;
        doc.payClientDisplay.innerText = client.name;
        
        doc.payProofFile.value = "";
        doc.payProofPath.value = "";
        doc.payProofStatus.innerText = "";
        
        doc.formLedgerPayment.reset();
        setupDateTime();
        
        doc.modalPayment.classList.add("active");
    });

    doc.formLedgerPayment.addEventListener("submit", async (e) => {
        e.preventDefault();
        const clientId = parseInt(doc.ledgerPayClientId.value);
        const amount = parseFloat(doc.ledgerPayAmount.value);
        
        if (isNaN(amount) || amount <= 0) {
            showToast("Invalid payment amount", "danger");
            return;
        }
        
        const isEdit = doc.editPaymentLedgerId.value !== "";
        
        if (isEdit) {
            const payload = {
                amount: amount,
                description: doc.ledgerPayDesc.value || "Cash Received",
                transaction_date: doc.ledgerPayDate.value || null,
                image_proof: doc.payProofPath.value || null
            };
            try {
                await apiCall(`/api/payments/${doc.editPaymentLedgerId.value}`, "PUT", payload);
                showToast("Payment receipt updated successfully");
                doc.modalPayment.classList.remove("active");
                await refreshData();
                viewLedger(clientId);
            } catch (err) {
                console.error("Edit payment failed:", err);
            }
        } else {
            const payload = {
                client_id: clientId,
                amount: amount,
                transaction_date: doc.ledgerPayDate.value || null,
                description: doc.ledgerPayDesc.value || "Cash Received",
                image_proof: doc.payProofPath.value || null
            };
            try {
                await apiCall("/api/payments", "POST", payload);
                showToast("Payment recorded successfully");
                doc.modalPayment.classList.remove("active");
                await refreshData();
                viewLedger(clientId);
            } catch (err) {
                console.error("Record payment failed:", err);
            }
        }
    });
}

// --- REPORTS CONTROLLER (FIXED QUERY STRING BUILDER) ---
function populateReportClientsDropdown() {
    const defaultOption = `<option value="">-- All Clients --</option>`;
    const options = state.clients.map(c => `<option value="${c.id}">${c.name}</option>`).join("");
    doc.reportClientSelect.innerHTML = defaultOption + options;
}

function setupReportHandlers() {
    doc.btnGenerateReport.addEventListener("click", async () => {
        const clientId = doc.reportClientSelect.value;
        const start = doc.reportStartDate.value;
        const end = doc.reportEndDate.value;
        
        let params = [];
        // Only append query parameters that have a valid value (fixes FastAPI 422 errors)
        if (clientId && clientId !== "") params.push(`client_id=${clientId}`);
        if (start && start !== "") params.push(`start_date=${start}`);
        if (end && end !== "") params.push(`end_date=${end}`);
        
        const queryStr = params.length > 0 ? "?" + params.join("&") : "";
        
        try {
            const report = await apiCall(`/api/reports${queryStr}`);
            
            doc.reportSalesVal.innerText = fmtMoney(report.total_sales);
            doc.reportPaymentsVal.innerText = fmtMoney(report.total_payments);
            doc.reportNetVal.innerText = fmtMoney(report.net_change);
            
            if (report.net_change > 0) {
                doc.reportNetVal.className = "metric-val text-danger";
            } else {
                doc.reportNetVal.className = "metric-val text-success";
            }

            if (report.entries.length === 0) {
                doc.reportTbody.innerHTML = `
                    <tr>
                        <td colspan="7" style="text-align:center; padding: 20px; color:var(--text-secondary);">
                            No transactions log match these query filters.
                        </td>
                    </tr>
                `;
            } else {
                doc.reportTbody.innerHTML = report.entries.map(e => `
                    <tr>
                        <td>${e.transaction_date}</td>
                        <td style="font-weight:600;">${e.client_name}</td>
                        <td>
                            <span class="badge ${e.transaction_type === 'sales_invoice' ? 'badge-invoice' : 'badge-payment'}">
                                ${e.transaction_type === 'sales_invoice' ? 'sales' : 'payment'}
                            </span>
                        </td>
                        <td>${e.description}</td>
                        <td class="text-right">${e.debit > 0 ? fmtMoney(e.debit) : '<span class="text-secondary">-</span>'}</td>
                        <td class="text-right">${e.credit > 0 ? fmtMoney(e.credit) : '<span class="text-secondary">-</span>'}</td>
                        <td class="text-right" style="font-weight:600;">${fmtMoney(e.running_balance)}</td>
                    </tr>
                `).join("");
            }
            
            doc.reportOutputView.style.display = "block";
            
        } catch (err) {
            console.error("Failed to generate report:", err);
        }
    });

    doc.btnPrintReport.addEventListener("click", () => {
        document.querySelectorAll(".print-biz-name").forEach(el => el.innerText = state.settings.business_name);
        document.querySelectorAll(".print-biz-contact").forEach(el => {
            el.innerText = `Phone: ${state.settings.phone || '-'} | Address: ${state.settings.address || '-'}`;
        });
        
        doc.reportOutputView.classList.add("print-active");
        window.print();
        doc.reportOutputView.classList.remove("print-active");
    });
}
