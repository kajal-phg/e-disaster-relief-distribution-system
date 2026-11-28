// e-Disaster Relief Distribution System
const accounts = [
    {
        email: "admin@relief.com",
        password: "12345",
        name: "Admin Coordinator",
        role: "coordinator"
    },
    {
        email: "handler@relief.com",
        password: "12345",
        name: "Request Handler",
        role: "handler"
    },
    {
        email: "volunteer@relief.com",
        password: "12345",
        name: "Field Volunteer",
        role: "volunteer"
    },
    {
        email: "donor@relief.com",
        password: "12345",
        name: "Resource Donor",
        role: "donor"
    }
];

// SAMPLE DATA
const defaultRequests = [
    {
        id: "REQ-101",
        location: "Model Town, Punjab",
        event: "Flooding",
        item: "Drinking Water",
        qty: 100,
        people: 80,
        urgency: "Immediate",
        severity: "Critical",
        priority: "High",
        score: 95,
        status: "Pending",
        volunteer: ""
    },
    {
        id: "REQ-102",
        location: "Civil Lines, Punjab",
        event: "Heavy Rainfall",
        item: "Food Packets",
        qty: 50,
        people: 40,
        urgency: "Within 6 hours",
        severity: "High",
        priority: "High",
        score: 80,
        status: "Allocated",
        volunteer: "Aman Singh"
    },
    {
        id: "REQ-103",
        location: "Rama Mandi, Punjab",
        event: "Flooding",
        item: "First Aid Kits",
        qty: 20,
        people: 20,
        urgency: "Within 24 hours",
        severity: "Moderate",
        priority: "Medium",
        score: 55,
        status: "Dispatched",
        volunteer: "Simran Kaur"
    },
    {
        id: "REQ-104",
        location: "Basti Sheikh, Punjab",
        event: "Heavy Rainfall",
        item: "Blankets",
        qty: 30,
        people: 25,
        urgency: "Within 24 hours",
        severity: "Low",
        priority: "Low",
        score: 30,
        status: "Delivered",
        volunteer: "Aman Singh"
    }
];

const defaultInventory = [
    { id: 1, name: "Drinking Water", category: "Water", total: 300, allocated: 0 },
    { id: 2, name: "Food Packets", category: "Food", total: 200, allocated: 50 },
    { id: 3, name: "First Aid Kits", category: "Medical", total: 100, allocated: 20 },
    { id: 4, name: "Blankets", category: "Clothing", total: 150, allocated: 0 },
    { id: 5, name: "ORS Packets", category: "Medical", total: 250, allocated: 0 }
];

const defaultVolunteers = [
    { name: "Aman Singh", area: "Model Town", skill: "Field Volunteer" },
    { name: "Simran Kaur", area: "Civil Lines", skill: "Medical Support" },
    { name: "Rohit Kumar", area: "Rama Mandi", skill: "Delivery Volunteer" }
];

const defaultDonations = [
    {
        donor: "Community Group",
        item: "Drinking Water",
        qty: 100,
        date: "2026-11-25",
        status: "Received"
    },
    {
        donor: "Local Store",
        item: "Blankets",
        qty: 40,
        date: "2026-11-26",
        status: "Pending"
    }
];

// LOAD AND SAVE DATA
function loadData(key, defaultValue) {
    const saved = localStorage.getItem(key);

    if (saved) {
        return JSON.parse(saved);
    }

    return JSON.parse(JSON.stringify(defaultValue));
}

let requests = loadData("relief_requests", defaultRequests);
let inventory = loadData("relief_inventory", defaultInventory);
let volunteers = loadData("relief_volunteers", defaultVolunteers);
let donations = loadData("relief_donations", defaultDonations);

let currentUser = null;
let formMode = "";

// Save all data in browser
function saveData() {
    localStorage.setItem("relief_requests", JSON.stringify(requests));
    localStorage.setItem("relief_inventory", JSON.stringify(inventory));
    localStorage.setItem("relief_volunteers", JSON.stringify(volunteers));
    localStorage.setItem("relief_donations", JSON.stringify(donations));
}

// LOGIN
document.getElementById("loginForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const account = accounts.find(function (user) {
        return user.email === email && user.password === password;
    });

    if (!account) {
        document.getElementById("loginError").textContent =
            "Invalid email or password. Please use a demo account.";
        return;
    }

    currentUser = account;
    document.getElementById("loginError").textContent = "";

    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("appPage").classList.remove("hidden");

    document.getElementById("userName").textContent = account.name;
    document.getElementById("userRole").textContent = roleName(account.role);
    document.getElementById("userAvatar").textContent = account.name.charAt(0);
    document.getElementById("topAvatar").textContent = account.name.charAt(0);
    document.getElementById("welcomeHeading").textContent = "Welcome, " + account.name;

    setupRole();
    navigate("dashboard");
    renderAll();
});

// Fill demo coordinator login
document.getElementById("fillDemo").addEventListener("click", function () {
    document.getElementById("loginEmail").value = "admin@relief.com";
    document.getElementById("loginPassword").value = "12345";
});

// Role name
function roleName(role) {
    const names = {
        coordinator: "Administrator / Coordinator",
        handler: "Request Handler",
        volunteer: "Volunteer",
        donor: "Donor / Resource Provider"
    };

    return names[role];
}

// SHOW ONLY THE MENU ALLOWED FOR EACH ROLE
function setupRole() {

    const allowedPages = {
        coordinator: ["dashboard", "requests", "inventory", "distribution", "volunteers", "donations", "reports"],
        handler: ["dashboard", "requests"],
        volunteer: ["dashboard", "distribution"],
        donor: ["dashboard", "donations"]
    };

    const allowed = allowedPages[currentUser.role];

    document.querySelectorAll(".nav-item").forEach(function (button) {
        const page = button.dataset.page;
        button.style.display = allowed.includes(page) ? "block" : "none";
    });

    document.querySelectorAll(".role-coordinator, .role-handler, .role-donor").forEach(function (button) {
        const classes = button.classList;

        const canSee =
            (classes.contains("role-coordinator") && currentUser.role === "coordinator") ||
            (classes.contains("role-handler") && currentUser.role === "handler") ||
            (classes.contains("role-donor") && currentUser.role === "donor");

        button.style.display = canSee ? "inline-block" : "none";
    });

    document.querySelectorAll(".role-coordinator").forEach(function (button) {
        if (!button.classList.contains("role-handler") && !button.classList.contains("role-donor")) {
            button.style.display = currentUser.role === "coordinator" ? "inline-block" : "none";
        }
    });

    if (currentUser.role === "volunteer") {
        document.getElementById("welcomeHeading").textContent = "Welcome, " + currentUser.name;
    }
}

// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", function () {
    currentUser = null;
    document.getElementById("appPage").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");
    document.getElementById("loginForm").reset();
});

// NAVIGATION
function navigate(page) {

    const allowedPages = {
        coordinator: ["dashboard", "requests", "inventory", "distribution", "volunteers", "donations", "reports"],
        handler: ["dashboard", "requests"],
        volunteer: ["dashboard", "distribution"],
        donor: ["dashboard", "donations"]
    };

    if (!currentUser || !allowedPages[currentUser.role].includes(page)) {
        showToast("This section is not available for your account.");
        return;
    }

    document.querySelectorAll(".page").forEach(function (section) {
        section.classList.remove("active");
    });

    document.getElementById(page + "Page").classList.add("active");

    document.querySelectorAll(".nav-item").forEach(function (button) {
        button.classList.toggle("active", button.dataset.page === page);
    });

    document.getElementById("currentPageName").textContent =
        page.charAt(0).toUpperCase() + page.slice(1);

    document.getElementById("sidebar").classList.remove("open");

    renderAll();
}

document.querySelectorAll(".nav-item").forEach(function (button) {
    button.addEventListener("click", function () {
        navigate(button.dataset.page);
    });
});

document.querySelectorAll("[data-open]").forEach(function (button) {
    button.addEventListener("click", function () {
        navigate(button.dataset.open);
    });
});

document.getElementById("menuBtn").addEventListener("click", function () {
    document.getElementById("sidebar").classList.toggle("open");
});

// DATE
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// HELPERS
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        const map = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };
        return map[character];
    });
}

function emptyRow(columns) {
    return `<tr><td colspan="${columns}" class="empty">No records available.</td></tr>`;
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(function () {
        toast.classList.remove("show");
    }, 2500);
}

function statusClass(status) {
    return status.toLowerCase();
}

function priorityClass(priority) {
    return priority.toLowerCase();
}

function availableStock(item) {
    return item.total - item.allocated;
}

// PRIORITY CALCULATION
function calculatePriority(severity, urgency, people) {

    let score = 0;

    if (severity === "Critical") score += 50;
    else if (severity === "High") score += 35;
    else if (severity === "Moderate") score += 20;
    else score += 10;

    if (urgency === "Immediate") score += 30;
    else if (urgency === "Within 6 hours") score += 20;
    else score += 10;

    score += Math.min(Number(people), 100) / 10;

    return Math.round(score);
}

function getPriority(score) {
    if (score >= 70) return "High";
    if (score >= 45) return "Medium";
    return "Low";
}

// RENDER EVERYTHING
function renderAll() {
    saveData();
    renderDashboard();
    renderRequests();
    renderInventory();
    renderDistribution();
    renderVolunteers();
    renderDonations();
    renderReports();
}

// DASHBOARD
function renderDashboard() {

    const pending = requests.filter(function (r) {
        return r.status === "Pending";
    }).length;

    const delivered = requests.filter(function (r) {
        return r.status === "Delivered";
    }).length;

    const totalStock = inventory.reduce(function (sum, item) {
        return sum + availableStock(item);
    }, 0);

    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("stockCount").textContent = totalStock;
    document.getElementById("deliveredCount").textContent = delivered;
    document.getElementById("volunteerCount").textContent = volunteers.length;

    let visibleRequests = requests;

    if (currentUser && currentUser.role === "volunteer") {
        visibleRequests = requests.filter(function (r) {
            return r.volunteer === currentUser.name;
        });
    }

    document.getElementById("recentTable").innerHTML =
        visibleRequests.slice().reverse().slice(0, 5).map(function (r) {
            return `
                <tr>
                    <td>${r.id}</td>
                    <td>${escapeHTML(r.location)}</td>
                    <td>${escapeHTML(r.item)}</td>
                    <td><span class="pill ${priorityClass(r.priority)}">${r.priority}</span></td>
                    <td><span class="pill ${statusClass(r.status)}">${r.status}</span></td>
                </tr>
            `;
        }).join("") || emptyRow(5);

    document.getElementById("dashboardStock").innerHTML =
        inventory.slice(0, 5).map(function (item) {

            const available = availableStock(item);
            const percent = item.total > 0 ? (available / item.total) * 100 : 0;

            return `
                <div>
                    <div class="stock-line">
                        <b>${escapeHTML(item.name)}</b>
                        <span>${available} available</span>
                    </div>
                    <div class="bar-bg">
                        <span style="width:${percent}%"></span>
                    </div>
                </div>
            `;
        }).join("") || '<p class="empty">No inventory available.</p>';
}

// REQUEST TABLE
function renderRequests() {

    const search = document.getElementById("requestSearch").value.toLowerCase();
    const filter = document.getElementById("requestFilter").value;

    let filtered = requests.filter(function (r) {

        const matchesSearch =
            (r.id + " " + r.location + " " + r.item)
            .toLowerCase().includes(search);

        const matchesStatus = filter === "All" || r.status === filter;

        return matchesSearch && matchesStatus;
    });

    if (currentUser && currentUser.role === "handler") {
        // Request handlers can see the requests they submitted in this demo.
        filtered = filtered.filter(function (r) {
            return r.createdBy === currentUser.email || !r.createdBy;
        });
    }

    document.getElementById("requestsTable").innerHTML =
        filtered.map(function (r) {

            let action = "";

            if (currentUser.role === "coordinator") {
                action = `<button class="action-btn" onclick="manageRequest('${r.id}')">Review</button>`;
            } else {
                action = `<span class="muted">View status</span>`;
            }

            return `
                <tr>
                    <td>${r.id}</td>
                    <td>${escapeHTML(r.location)}</td>
                    <td>${escapeHTML(r.event)}</td>
                    <td>${escapeHTML(r.item)}</td>
                    <td>${r.qty}</td>
                    <td><span class="pill ${priorityClass(r.priority)}">${r.priority}</span></td>
                    <td><span class="pill ${statusClass(r.status)}">${r.status}</span></td>
                    <td>${action}</td>
                </tr>
            `;
        }).join("") || emptyRow(8);
}

// INVENTORY TABLE
function renderInventory() {

    const total = inventory.reduce(function (sum, item) {
        return sum + availableStock(item);
    }, 0);

    const low = inventory.filter(function (item) {
        return availableStock(item) < 50;
    }).length;

    document.getElementById("totalUnits").textContent = total;
    document.getElementById("lowStockCount").textContent = low;

    document.getElementById("inventoryTable").innerHTML =
        inventory.map(function (item) {

            const available = availableStock(item);

            return `
                <tr>
                    <td>${escapeHTML(item.name)}</td>
                    <td>${escapeHTML(item.category)}</td>
                    <td>${item.total}</td>
                    <td>${item.allocated}</td>
                    <td>${available}</td>
                    <td>
                        ${currentUser.role === "coordinator"
                            ? `<button class="action-btn" onclick="updateStock(${item.id})">Update</button>`
                            : "View only"}
                    </td>
                </tr>
            `;
        }).join("") || emptyRow(6);
}

// DISTRIBUTION TABLE
function renderDistribution() {

    let list = requests.filter(function (r) {
        return r.status === "Allocated" || r.status === "Dispatched" || r.status === "Delivered";
    });

    if (currentUser.role === "volunteer") {
        list = list.filter(function (r) {
            return r.volunteer === currentUser.name;
        });
    }

    document.getElementById("distributionTable").innerHTML =
        list.map(function (r) {

            let action = "";

            if (currentUser.role === "coordinator" && r.status === "Allocated") {
                action = `<button class="action-btn" onclick="updateDelivery('${r.id}')">Mark Dispatched</button>`;
            } else if (currentUser.role === "volunteer" && r.status === "Dispatched") {
                action = `<button class="action-btn" onclick="updateDelivery('${r.id}')">Confirm Delivery</button>`;
            } else {
                action = `<span class="muted">—</span>`;
            }

            return `
                <tr>
                    <td>${r.id}</td>
                    <td>${escapeHTML(r.location)}</td>
                    <td>${escapeHTML(r.item)}</td>
                    <td>${r.qty}</td>
                    <td>${escapeHTML(r.volunteer || "Not assigned")}</td>
                    <td><span class="pill ${statusClass(r.status)}">${r.status}</span></td>
                    <td>${action}</td>
                </tr>
            `;
        }).join("") || emptyRow(7);
}

// VOLUNTEERS
function renderVolunteers() {

    document.getElementById("volunteerList").innerHTML =
        volunteers.map(function (v) {
            return `
                <div class="volunteer-card">
                    <strong>${escapeHTML(v.name)}</strong>
                    <p>${escapeHTML(v.skill)}</p>
                    <p>Area: ${escapeHTML(v.area)}</p>
                    <span>Registered volunteer</span>
                </div>
            `;
        }).join("") || '<p class="empty">No volunteers registered.</p>';
}

// DONATIONS
function renderDonations() {

    document.getElementById("donationTable").innerHTML =
        donations.map(function (d, index) {

            let action = "";

            if (currentUser.role === "coordinator" && d.status === "Pending") {
                action = `<button class="action-btn" onclick="approveDonation(${index})">Approve</button>`;
            }

            return `
                <tr>
                    <td>${escapeHTML(d.donor)}</td>
                    <td>${escapeHTML(d.item)}</td>
                    <td>${d.qty}</td>
                    <td>${escapeHTML(d.date)}</td>
                    <td>
                        <span class="pill ${d.status === "Received" ? "delivered" : "pending"}">
                            ${d.status}
                        </span>
                        ${action}
                    </td>
                </tr>
            `;
        }).join("") || emptyRow(5);
}

// REPORTS
function renderReports() {

    const total = requests.length;

    const delivered = requests.filter(function (r) {
        return r.status === "Delivered";
    }).length;

    const pending = requests.filter(function (r) {
        return r.status === "Pending";
    }).length;

    const rate = total ? Math.round(delivered / total * 100) : 0;

    document.getElementById("reportTotal").textContent = total;
    document.getElementById("reportDelivered").textContent = delivered;
    document.getElementById("reportPending").textContent = pending;
    document.getElementById("reportRate").textContent = rate + "%";

    const statuses = ["Pending", "Allocated", "Dispatched", "Delivered"];

    document.getElementById("reportBars").innerHTML =
        statuses.map(function (status) {

            const count = requests.filter(function (r) {
                return r.status === status;
            }).length;

            const width = total ? count / total * 100 : 0;

            return `
                <div class="report-bar-row">
                    <label>${status}</label>
                    <div class="report-track">
                        <span style="width:${width}%"></span>
                    </div>
                    <strong>${count}</strong>
                </div>
            `;
        }).join("");
}

// FORM FIELD HELPER
function makeField(label, name, type, options, full) {

    let control = "";

    if (type === "select") {
        control = `
            <select name="${name}" required>
                ${options.map(function (option) {
                    return `<option value="${option}">${option}</option>`;
                }).join("")}
            </select>
        `;
    } else if (type === "textarea") {
        control = `<textarea name="${name}" required></textarea>`;
    } else {
        control = `<input type="${type}" name="${name}" min="${type === "number" ? "1" : ""}" required>`;
    }

    return `
        <div class="form-field ${full ? "full" : ""}">
            <label>${label}</label>
            ${control}
        </div>
    `;
}

// OPEN FORM
function openForm(title, fields, mode, buttonText) {
    formMode = mode;
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("formFields").innerHTML = fields;
    document.getElementById("saveBtn").textContent = buttonText;
    document.getElementById("modalOverlay").classList.add("show");
}

function closeForm() {
    document.getElementById("modalOverlay").classList.remove("show");
    document.getElementById("dataForm").reset();
}

document.getElementById("closeModal").addEventListener("click", closeForm);
document.getElementById("cancelModal").addEventListener("click", closeForm);

document.getElementById("modalOverlay").addEventListener("click", function (event) {
    if (event.target.id === "modalOverlay") {
        closeForm();
    }
});

// NEW REQUEST FORM
function newRequestForm() {

    const fields =
        makeField("Affected Location", "location", "text") +
        makeField("Disaster Event", "event", "select",
            ["Flooding", "Heavy Rainfall", "Earthquake", "Cyclone", "Landslide", "Other"]) +
        makeField("Resource Required", "item", "select",
            ["Drinking Water", "Food Packets", "First Aid Kits", "Blankets", "ORS Packets", "Medicines", "Clothing", "Other"]) +
        makeField("Quantity Required", "qty", "number") +
        makeField("People Affected", "people", "number") +
        makeField("Severity", "severity", "select",
            ["Critical", "High", "Moderate", "Low"]) +
        makeField("Urgency", "urgency", "select",
            ["Immediate", "Within 6 hours", "Within 24 hours"]) +
        makeField("Additional Details", "details", "textarea", null, true);

    openForm("Submit Relief Request", fields, "request", "Submit Request");
}

// ADD STOCK FORM
function addStockForm() {

    const fields =
        makeField("Resource Name", "name", "text") +
        makeField("Category", "category", "select",
            ["Water", "Food", "Medical", "Clothing", "Shelter", "Other"]) +
        makeField("Quantity", "qty", "number");

    openForm("Add Inventory Stock", fields, "stock", "Add Stock");
}

// UPDATE STOCK FORM
function updateStock(id) {

    const item = inventory.find(function (i) {
        return i.id === id;
    });

    const fields =
        makeField("Resource Name", "name", "text") +
        makeField("Quantity to Add", "qty", "number");

    openForm("Update Stock", fields, "updateStock", "Update Stock");

    document.querySelector('[name="name"]').value = item.name;
    document.querySelector('[name="name"]').readOnly = true;
}

// ADD VOLUNTEER FORM
function addVolunteerForm() {

    const fields =
        makeField("Volunteer Name", "name", "text") +
        makeField("Assigned Area", "area", "text") +
        makeField("Skill / Role", "skill", "select",
            ["Field Volunteer", "Medical Support", "Delivery Volunteer", "Coordinator"]);

    openForm("Register Volunteer", fields, "volunteer", "Add Volunteer");
}

// DONATION FORM
function donationForm() {

    const fields =
        makeField("Donor Name", "donor", "text") +
        makeField("Resource", "item", "select",
            ["Drinking Water", "Food Packets", "First Aid Kits", "Blankets", "ORS Packets", "Medicines", "Clothing"]) +
        makeField("Quantity Offered", "qty", "number");

    openForm("Register Donation", fields, "donation", "Submit Donation");
}

// FORM BUTTONS
document.querySelectorAll("[data-action]").forEach(function (button) {

    button.addEventListener("click", function () {

        const action = button.dataset.action;

        if (action === "new-request") newRequestForm();
        if (action === "add-stock") addStockForm();
        if (action === "add-volunteer") addVolunteerForm();
        if (action === "add-donation") donationForm();
    });
});

// SAVE FORM DATA
document.getElementById("dataForm").addEventListener("submit", function (event) {

    event.preventDefault();

    const data = Object.fromEntries(new FormData(event.target).entries());

    if (formMode === "request") {

        // location should not be only spaces
        if (data.location.trim() === "") {
            showToast("Please enter the location.");
            return;
        }

        const score = calculatePriority(data.severity, data.urgency, data.people);

        const nextNumber = requests.reduce(function (max, request) {
            return Math.max(max, Number(request.id.split("-")[1]));
        }, 100) + 1;

        requests.push({
            id: "REQ-" + nextNumber,
            location: data.location,
            event: data.event,
            item: data.item,
            qty: Number(data.qty),
            people: Number(data.people),
            urgency: data.urgency,
            severity: data.severity,
            priority: getPriority(score),
            score: score,
            status: "Pending",
            volunteer: "",
            createdBy: currentUser.email
        });

        showToast("Request submitted successfully.");

    } else if (formMode === "stock") {

        const existing = inventory.find(function (item) {
            return item.name.toLowerCase() === data.name.toLowerCase();
        });

        if (existing) {
            existing.total += Number(data.qty);
        } else {
            inventory.push({
                id: Date.now(),
                name: data.name,
                category: data.category,
                total: Number(data.qty),
                allocated: 0
            });
        }

        showToast("Inventory stock added.");

    } else if (formMode === "updateStock") {

        const item = inventory.find(function (i) {
            return i.name === data.name;
        });

        item.total += Number(data.qty);
        showToast("Stock updated.");

    } else if (formMode === "volunteer") {

        volunteers.push({
            name: data.name,
            area: data.area,
            skill: data.skill
        });

        showToast("Volunteer registered.");

    } else if (formMode === "allocate") {

        const request = requests.find(function (r) {
            return r.id === data.id;
        });

        const item = inventory.find(function (i) {
            return i.name.toLowerCase() === request.item.toLowerCase();
        });

        if (availableStock(item) < request.qty) {
            showToast("Unable to allocate. Please check stock.");
            return;
        }

        item.allocated += request.qty;
        request.volunteer = data.volunteer;
        request.status = "Allocated";

        showToast("Resources allocated successfully.");

    } else if (formMode === "donation") {

        donations.push({
            donor: data.donor,
            item: data.item,
            qty: Number(data.qty),
            date: new Date().toISOString().slice(0, 10),
            status: "Pending"
        });

        showToast("Donation submitted for approval.");
    }

    closeForm();
    renderAll();
});

// REVIEW AND ALLOCATE REQUEST
function manageRequest(id) {

    const request = requests.find(function (r) {
        return r.id === id;
    });

    if (!request || request.status !== "Pending") {
        showToast("This request has already been processed.");
        return;
    }

    const matchingItem = inventory.find(function (item) {
        return item.name.toLowerCase() === request.item.toLowerCase();
    });

    if (!matchingItem) {
        showToast("This resource is not listed in inventory.");
        return;
    }

    if (availableStock(matchingItem) < request.qty) {
        showToast("Not enough stock. Please check inventory.");
        return;
    }

    const volunteerOptions = volunteers.map(function (v) {
        return v.name;
    });

    if (volunteerOptions.length === 0) {
        showToast("Add a volunteer before allocating this request.");
        return;
    }

    const fields =
        makeField("Request ID", "id", "text") +
        makeField("Assign Volunteer", "volunteer", "select", volunteerOptions);

    openForm("Allocate " + request.id, fields, "allocate", "Confirm Allocation");

    document.querySelector('[name="id"]').value = request.id;
    document.querySelector('[name="id"]').readOnly = true;
}

// UPDATE DELIVERY STATUS
function updateDelivery(id) {

    const request = requests.find(function (r) {
        return r.id === id;
    });

    if (!request) return;

    if (currentUser.role === "coordinator" && request.status === "Allocated") {
        request.status = "Dispatched";
        showToast("Relief items marked as dispatched.");
    } else if (currentUser.role === "volunteer" &&
               request.status === "Dispatched" &&
               request.volunteer === currentUser.name) {

        const item = inventory.find(function (i) {
            return i.name.toLowerCase() === request.item.toLowerCase();
        });

        if (item) {
            item.allocated -= request.qty;
            item.total -= request.qty;
        }

        request.status = "Delivered";
        showToast("Delivery confirmed successfully.");
    } else {
        showToast("You cannot update this delivery.");
        return;
    }

    renderAll();
}

// APPROVE DONATION
function approveDonation(index) {

    const donation = donations[index];

    if (!donation || donation.status !== "Pending") return;

    const existing = inventory.find(function (item) {
        return item.name.toLowerCase() === donation.item.toLowerCase();
    });

    if (existing) {
        existing.total += donation.qty;
    } else {
        inventory.push({
            id: Date.now(),
            name: donation.item,
            category: "Other",
            total: donation.qty,
            allocated: 0
        });
    }

    donation.status = "Received";

    showToast("Donation approved and added to inventory.");
    renderAll();
}

// SEARCH AND FILTER
document.getElementById("requestSearch").addEventListener("input", renderRequests);
document.getElementById("requestFilter").addEventListener("change", renderRequests);

// REPORT DOWNLOAD
document.getElementById("downloadReport").addEventListener("click", function () {

    const rows = [
        ["Request ID", "Location", "Disaster", "Resource", "Quantity", "Priority", "Status", "Volunteer"]
    ];

    requests.forEach(function (r) {
        rows.push([
            r.id,
            r.location,
            r.event,
            r.item,
            r.qty,
            r.priority,
            r.status,
            r.volunteer
        ]);
    });

    const csv = rows.map(function (row) {
        return row.map(function (value) {
            return '"' + String(value).replace(/"/g, '""') + '"';
        }).join(",");
    }).join("\n");

    const file = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(file);
    link.download = "relief-report.csv";
    link.click();

    URL.revokeObjectURL(link.href);
    showToast("Report downloaded.");
});
