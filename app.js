// بيانات التطبيق
let currentUser = null;
let products = JSON.parse(localStorage.getItem("products")) || [];
let customers = JSON.parse(localStorage.getItem("customers")) || [];
let invoices = JSON.parse(localStorage.getItem("invoices")) || [];
let returns = JSON.parse(localStorage.getItem("returns")) || [];
let users = JSON.parse(localStorage.getItem("users")) || [];
let cart = [];

// أدوار المستخدمين والأذونات
const userRoles = {
  admin: {
    products: { view: true, add: true, edit: true, delete: true },
    sales: { view: true, add: true },
    returns: { view: true, add: true },
    invoices: { view: true },
    customers: { view: true, add: true, edit: true, delete: true },
    users: { view: true, add: true, edit: true, delete: true },
    reports: { view: true },
    backup: { view: true, create: true, restore: true },
  },
  cashier: {
    products: { view: true, add: false, edit: false, delete: false },
    sales: { view: true, add: true },
    returns: { view: true, add: true },
    invoices: { view: true },
    customers: { view: true, add: true, edit: false, delete: false },
    users: { view: false, add: false, edit: false, delete: false },
    reports: { view: false },
    backup: { view: false, create: false, restore: false },
  },
  viewer: {
    products: { view: true, add: false, edit: false, delete: false },
    sales: { view: true, add: false },
    returns: { view: true, add: false },
    invoices: { view: true },
    customers: { view: true, add: false, edit: false, delete: false },
    users: { view: false, add: false, edit: false, delete: false },
    reports: { view: true },
    backup: { view: false, create: false, restore: false },
  },
};

// تهيئة التطبيق
document.addEventListener("DOMContentLoaded", function () {
  // إذا كانت صفحة تسجيل الدخول
  if (document.getElementById("loginForm")) {
    initLoginPage();
  }

  // إذا كانت صفحة لوحة التحكم
  if (document.getElementById("dashboard-section")) {
    initDashboard();
  }
});

// تهيئة صفحة تسجيل الدخول
function initLoginPage() {
  // إضافة مستخدم افتراضي إذا لم يكن هناك مستخدمين
  if (localStorage.getItem("users") === null) {
    const defaultUser = {
      id: 1,
      username: "admin",
      password: "123456",
      email: "admin@example.com",
      role: "admin",
      active: true,
    };
    users = [defaultUser];
    localStorage.setItem("users", JSON.stringify(users));
  }

  const loginForm = document.getElementById("loginForm");

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    // تحقق من بيانات الدخول
    const user = users.find(
      (u) => u.username === username && u.password === password && u.active
    );

    if (user) {
      // حفظ حالة تسجيل الدخول
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("currentUser", JSON.stringify(user));
      // توجيه إلى لوحة التحكم
      window.location.href = "dashboard.html";
    } else {
      alert("اسم المستخدم أو كلمة المرور غير صحيحة");
    }
  });
}

// تهيئة لوحة التحكم
function initDashboard() {
  // التحقق من تسجيل الدخول
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  if (!isLoggedIn) {
    window.location.href = "index.html";
    return;
  }

  // تحميل المستخدم الحالي
  currentUser = JSON.parse(localStorage.getItem("currentUser"));
  document.getElementById(
    "currentUserName"
  ).textContent = `مرحباً، ${currentUser.username}`;

  // تحميل البيانات من التخزين المحلي
  loadData();

  // إعداد مستمعي الأحداث
  setupEventListeners();

  // تحديث واجهة المستخدم بناءً على الصلاحيات
  updatePermissions();

  // تحديث واجهة المستخدم
  updateUI();
}

// تحميل البيانات من التخزين المحلي
function loadData() {
  products = JSON.parse(localStorage.getItem("products")) || [];
  customers = JSON.parse(localStorage.getItem("customers")) || [];
  invoices = JSON.parse(localStorage.getItem("invoices")) || [];
  returns = JSON.parse(localStorage.getItem("returns")) || [];
  users = JSON.parse(localStorage.getItem("users")) || [];
}

// حفظ البيانات إلى التخزين المحلي
function saveData() {
  localStorage.setItem("products", JSON.stringify(products));
  localStorage.setItem("customers", JSON.stringify(customers));
  localStorage.setItem("invoices", JSON.stringify(invoices));
  localStorage.setItem("returns", JSON.stringify(returns));
  localStorage.setItem("users", JSON.stringify(users));
}

// تحديث الصلاحيات بناءً على دور المستخدم
function updatePermissions() {
  const permissions = userRoles[currentUser.role];

  // إخفاء الأقسام غير المسموح بها
  if (!permissions.users.view) {
    document.querySelector(
      '[data-section="users"]'
    ).parentElement.style.display = "none";
  }

  if (!permissions.backup.view) {
    document.querySelector(
      '[data-section="backup"]'
    ).parentElement.style.display = "none";
  }

  // إخفاء الأزرار غير المسموح بها
  if (!permissions.products.add) {
    document.getElementById("addProductBtn").style.display = "none";
  }

  if (!permissions.customers.add) {
    document.getElementById("addCustomerBtn").style.display = "none";
  }

  if (!permissions.users.add) {
    document.getElementById("addUserBtn").style.display = "none";
  }
}

// إعداد مستمعي الأحداث
function setupEventListeners() {
  // التنقل بين الأقسام
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const sectionId = this.getAttribute("data-section") + "-section";
      switchSection(sectionId);

      // تحديث حالة الرابط النشط
      navLinks.forEach((l) => l.classList.remove("active"));
      this.classList.add("active");

      // إظهار أو إخفاء أزرار الطباعة والتصدير
      const printBtn = document.getElementById("printBtn");
      const exportPdfBtn = document.getElementById("exportPdfBtn");

      if (sectionId === "invoices-section") {
        printBtn.classList.remove("hidden");
        exportPdfBtn.classList.remove("hidden");
      } else {
        printBtn.classList.add("hidden");
        exportPdfBtn.classList.add("hidden");
      }
    });
  });

  // تسجيل الخروج
  document.getElementById("logoutBtn").addEventListener("click", function () {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
  });

  // إضافة منتج
  document
    .getElementById("addProductBtn")
    .addEventListener("click", function () {
      openModal("productModal");
    });

  // حفظ منتج
  document
    .getElementById("productForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();
      saveProduct();
    });

  // إضافة عميل
  document
    .getElementById("addCustomerBtn")
    .addEventListener("click", function () {
      openModal("customerModal");
    });

  // حفظ عميل
  document
    .getElementById("customerForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();
      saveCustomer();
    });

  // إضافة مستخدم
  document.getElementById("addUserBtn").addEventListener("click", function () {
    openModal("userModal");
  });

  // حفظ مستخدم
  document.getElementById("userForm").addEventListener("submit", function (e) {
    e.preventDefault();
    saveUser();
  });

  // إغلاق النماذج المنبثقة
  document.querySelectorAll(".close").forEach((closeBtn) => {
    closeBtn.addEventListener("click", function () {
      closeModals();
    });
  });

  // البحث عن منتج
  document
    .getElementById("productSearch")
    .addEventListener("input", function () {
      filterProducts(this.value);
    });

  // إتمام عملية البيع
  document.getElementById("checkoutBtn").addEventListener("click", function () {
    checkout();
  });

  // طباعة الفاتورة
  document
    .getElementById("printInvoiceBtn")
    .addEventListener("click", function () {
      printInvoice();
    });

  // تحميل الفواتير للمرتجعات
  document
    .getElementById("invoiceSelect")
    .addEventListener("change", function () {
      loadInvoiceForReturn(this.value);
    });

  // معالجة المرتجع
  document
    .getElementById("processReturnBtn")
    .addEventListener("click", function () {
      processReturn();
    });

  // إنشاء نسخة احتياطية
  document
    .getElementById("createBackupBtn")
    .addEventListener("click", function () {
      createBackup();
    });

  // استعادة نسخة احتياطية
  document
    .getElementById("restoreBackupBtn")
    .addEventListener("click", function () {
      document.getElementById("restoreFile").click();
    });

  document
    .getElementById("restoreFile")
    .addEventListener("change", function (e) {
      restoreBackup(e.target.files[0]);
    });

  // النقر خارج النموذج لإغلاقه
  window.addEventListener("click", function (e) {
    if (e.target.classList.contains("modal")) {
      closeModals();
    }
  });
}

// التبديل بين الأقسام
function switchSection(sectionId) {
  // إخفاء جميع الأقسام
  document.querySelectorAll(".content-section").forEach((section) => {
    section.classList.remove("active");
  });

  // إظهار القسم المحدد
  document.getElementById(sectionId).classList.add("active");

  // تحديث عنوان المحتوى
  const sectionTitle = document.getElementById("contentTitle");
  sectionTitle.textContent = document.querySelector(
    `[data-section="${sectionId.split("-")[0]}"]`
  ).textContent;

  // إذا كان قسم التقارير، قم بتحميل الرسوم البيانية
  if (sectionId === "reports-section") {
    loadCharts();
  }

  // إذا كان قسم المرتجعات، قم بتحميل الفواتير
  if (sectionId === "returns-section") {
    loadInvoicesForReturn();
  }

  // إذا كان قسم المستخدمين، قم بتحميل جدول المستخدمين
  if (sectionId === "users-section") {
    updateUsersTable();
  }
}

// فتح النموذج المنبثق
function openModal(modalId) {
  document.getElementById(modalId).style.display = "block";
}

// إغلاق جميع النماذج المنبثقة
function closeModals() {
  document.querySelectorAll(".modal").forEach((modal) => {
    modal.style.display = "none";
  });
}

// حفظ المنتج
function saveProduct() {
  const productId = document.getElementById("productForm").dataset.editId;
  let product;

  if (productId) {
    // تعديل منتج موجود
    product = products.find((p) => p.id == productId);
    product.name = document.getElementById("productName").value;
    product.price = parseFloat(document.getElementById("productPrice").value);
    product.quantity = parseInt(
      document.getElementById("productQuantity").value
    );
    product.category = document.getElementById("productCategory").value;

    // مسح معرف التعديل
    delete document.getElementById("productForm").dataset.editId;
  } else {
    // إضافة منتج جديد
    product = {
      id: Date.now(),
      name: document.getElementById("productName").value,
      price: parseFloat(document.getElementById("productPrice").value),
      quantity: parseInt(document.getElementById("productQuantity").value),
      category: document.getElementById("productCategory").value,
    };

    products.push(product);
  }

  saveData();
  updateProductsTable();
  loadProductsForSale();
  closeModals();

  // إعادة تعيين النموذج
  document.getElementById("productForm").reset();
}

// حفظ العميل
function saveCustomer() {
  const customerId = document.getElementById("customerForm").dataset.editId;
  let customer;

  if (customerId) {
    // تعديل عميل موجود
    customer = customers.find((c) => c.id == customerId);
    customer.name = document.getElementById("customerName").value;
    customer.phone = document.getElementById("customerPhone").value;
    customer.email = document.getElementById("customerEmail").value;

    // مسح معرف التعديل
    delete document.getElementById("customerForm").dataset.editId;
  } else {
    // إضافة عميل جديد
    customer = {
      id: Date.now(),
      name: document.getElementById("customerName").value,
      phone: document.getElementById("customerPhone").value,
      email: document.getElementById("customerEmail").value,
      purchases: 0,
    };

    customers.push(customer);
  }

  saveData();
  updateCustomersTable();
  updateCustomerSelect();
  closeModals();

  // إعادة تعيين النموذج
  document.getElementById("customerForm").reset();
}

// حفظ المستخدم
function saveUser() {
  const userId = document.getElementById("userForm").dataset.editId;
  let user;

  if (userId) {
    // تعديل مستخدم موجود
    user = users.find((u) => u.id == userId);
    user.username = document.getElementById("userName").value;
    user.email = document.getElementById("userEmail").value;
    user.role = document.getElementById("userRole").value;

    // إذا تم إدخال كلمة مرور جديدة، قم بتحديثها
    const password = document.getElementById("userPassword").value;
    if (password) {
      user.password = password;
    }

    // مسح معرف التعديل
    delete document.getElementById("userForm").dataset.editId;
  } else {
    // إضافة مستخدم جديد
    user = {
      id: Date.now(),
      username: document.getElementById("userName").value,
      email: document.getElementById("userEmail").value,
      password: document.getElementById("userPassword").value,
      role: document.getElementById("userRole").value,
      active: true,
    };

    users.push(user);
  }

  saveData();
  updateUsersTable();
  closeModals();

  // إعادة تعيين النموذج
  document.getElementById("userForm").reset();
}

// تحديث واجهة المستخدم
function updateUI() {
  updateProductsTable();
  updateCustomersTable();
  updateInvoicesTable();
  updateDashboardStats();
  loadProductsForSale();
  updateCustomerSelect();
}

// تحديث جدول المنتجات
function updateProductsTable() {
  const tableBody = document.getElementById("productsTableBody");
  tableBody.innerHTML = "";

  products.forEach((product) => {
    const row = document.createElement("tr");
    row.innerHTML = `
            <td>${product.name}</td>
            <td>${product.price.toFixed(2)} ر.س</td>
            <td>${product.quantity}</td>
            <td>${product.category || "-"}</td>
            <td>
                <button class="btn btn-sm" onclick="editProduct(${
                  product.id
                })">تعديل</button>
                <button class="btn btn-sm" style="background-color: #e74c3c;" onclick="deleteProduct(${
                  product.id
                })">حذف</button>
            </td>
        `;
    tableBody.appendChild(row);
  });
}

// تحديث جدول العملاء
function updateCustomersTable() {
  const tableBody = document.getElementById("customersTableBody");
  tableBody.innerHTML = "";

  customers.forEach((customer) => {
    const row = document.createElement("tr");
    row.innerHTML = `
            <td>${customer.name}</td>
            <td>${customer.phone || "-"}</td>
            <td>${customer.email || "-"}</td>
            <td>${customer.purchases}</td>
            <td>
                <button class="btn btn-sm" onclick="editCustomer(${
                  customer.id
                })">تعديل</button>
                <button class="btn btn-sm" style="background-color: #e74c3c;" onclick="deleteCustomer(${
                  customer.id
                })">حذف</button>
            </td>
        `;
    tableBody.appendChild(row);
  });
}

// تحديث جدول المستخدمين
function updateUsersTable() {
  const tableBody = document.getElementById("usersTableBody");
  tableBody.innerHTML = "";

  users.forEach((user) => {
    const row = document.createElement("tr");
    row.innerHTML = `
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td>${user.role}</td>
            <td>${user.active ? "نشط" : "غير نشط"}</td>
            <td>
                <button class="btn btn-sm" onclick="editUser(${
                  user.id
                })">تعديل</button>
                <button class="btn btn-sm" style="background-color: ${
                  user.active ? "#e74c3c" : "#27ae60"
                };" onclick="toggleUser(${user.id})">${
      user.active ? "تعطيل" : "تفعيل"
    }</button>
            </td>
        `;
    tableBody.appendChild(row);
  });
}

// تحديث جدول الفواتير
function updateInvoicesTable() {
  const tableBody = document.getElementById("invoicesTableBody");
  tableBody.innerHTML = "";

  invoices.forEach((invoice) => {
    const row = document.createElement("tr");
    row.innerHTML = `
            <td>${invoice.id}</td>
            <td>${new Date(invoice.date).toLocaleDateString("ar-SA")}</td>
            <td>${invoice.customer || "عميل نقدي"}</td>
            <td>${invoice.total.toFixed(2)} ر.س</td>
            <td>${invoice.paid ? "مدفوعة" : "غير مدفوعة"}</td>
            <td>
                <button class="btn btn-sm" onclick="viewInvoice(${
                  invoice.id
                })">عرض</button>
            </td>
        `;
    tableBody.appendChild(row);
  });
}

// تحديث إحصائيات لوحة التحكم
function updateDashboardStats() {
  // إجمالي المبيعات
  const totalSales = invoices.reduce((sum, invoice) => sum + invoice.total, 0);
  document.getElementById("totalSales").textContent =
    totalSales.toFixed(2) + " ر.س";

  // عدد المنتجات
  document.getElementById("totalProducts").textContent = products.length;

  // عدد العملاء
  document.getElementById("totalCustomers").textContent = customers.length;

  // عدد الفواتير اليوم
  const today = new Date().toDateString();
  const todayInvoices = invoices.filter(
    (invoice) => new Date(invoice.date).toDateString() === today
  );
  document.getElementById("todayInvoices").textContent = todayInvoices.length;

  // تحديث أحدث المعاملات
  updateRecentTransactions();

  // تحديث الرسم البياني في لوحة التحكم
  updateDashboardChart();
}

// تحديث أحدث المعاملات
function updateRecentTransactions() {
  const tableBody = document.querySelector("#recentTransactions tbody");
  tableBody.innerHTML = "";

  // أخذ آخر 5 فواتير
  const recentInvoices = [...invoices]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  recentInvoices.forEach((invoice) => {
    const row = document.createElement("tr");
    row.innerHTML = `
            <td>${invoice.id}</td>
            <td>${new Date(invoice.date).toLocaleDateString("ar-SA")}</td>
            <td>${invoice.customer || "عميل نقدي"}</td>
            <td>${invoice.total.toFixed(2)} ر.س</td>
            <td>${invoice.paid ? "مدفوعة" : "غير مدفوعة"}</td>
        `;
    tableBody.appendChild(row);
  });
}

// تحديث اختيار العملاء
function updateCustomerSelect() {
  const customerSelect = document.getElementById("customerSelect");
  customerSelect.innerHTML = '<option value="">اختر العميل (اختياري)</option>';

  customers.forEach((customer) => {
    const option = document.createElement("option");
    option.value = customer.id;
    option.textContent = customer.name;
    customerSelect.appendChild(option);
  });
}

// تحميل المنتجات للبيع
function loadProductsForSale() {
  const productsGrid = document.getElementById("productsGrid");
  productsGrid.innerHTML = "";

  products.forEach((product) => {
    if (product.quantity > 0) {
      const productElement = document.createElement("div");
      productElement.className = "product-item";
      productElement.innerHTML = `
                <h4>${product.name}</h4>
                <p>${product.price.toFixed(2)} ر.س</p>
                <p>المتبقي: ${product.quantity}</p>
            `;
      productElement.addEventListener("click", () => addToCart(product));
      productsGrid.appendChild(productElement);
    }
  });
}

// تحميل الفواتير للمرتجعات
function loadInvoicesForReturn() {
  const invoiceSelect = document.getElementById("invoiceSelect");
  invoiceSelect.innerHTML = '<option value="">اختر الفاتورة</option>';

  invoices.forEach((invoice) => {
    const option = document.createElement("option");
    option.value = invoice.id;
    option.textContent = `فاتورة #${invoice.id} - ${
      invoice.customer || "عميل نقدي"
    } - ${new Date(invoice.date).toLocaleDateString("ar-SA")}`;
    invoiceSelect.appendChild(option);
  });
}

// تحميل فاتورة محددة للمرتجع
function loadInvoiceForReturn(invoiceId) {
  const returnItems = document.getElementById("returnItems");
  returnItems.innerHTML = "";

  if (!invoiceId) return;

  const invoice = invoices.find((inv) => inv.id == invoiceId);
  if (!invoice) return;

  invoice.items.forEach((item) => {
    const returnItem = document.createElement("div");
    returnItem.className = "return-item";
    returnItem.innerHTML = `
            <div>
                <h4>${item.name}</h4>
                <p>الكمية: ${item.quantity}</p>
            </div>
            <div>
                <input type="number" min="0" max="${
                  item.quantity
                }" value="0" onchange="updateReturnTotal()" data-price="${
      item.price
    }" data-id="${item.id}">
                <span>${item.price.toFixed(2)} ر.س</span>
            </div>
        `;
    returnItems.appendChild(returnItem);
  });

  updateReturnTotal();
}

// تحديث إجمالي المرتجع
function updateReturnTotal() {
  let total = 0;
  const inputs = document.querySelectorAll(".return-item input");

  inputs.forEach((input) => {
    const quantity = parseInt(input.value);
    const price = parseFloat(input.getAttribute("data-price"));
    total += quantity * price;
  });

  document.getElementById("returnTotal").textContent =
    total.toFixed(2) + " ر.س";
}

// معالجة المرتجع
function processReturn() {
  const invoiceId = document.getElementById("invoiceSelect").value;
  if (!invoiceId) {
    alert("يرجى اختيار فاتورة للمرتجع");
    return;
  }

  const invoice = invoices.find((inv) => inv.id == invoiceId);
  if (!invoice) return;

  const returnItems = [];
  const inputs = document.querySelectorAll(".return-item input");

  inputs.forEach((input) => {
    const quantity = parseInt(input.value);
    if (quantity > 0) {
      const productId = input.getAttribute("data-id");
      const price = parseFloat(input.getAttribute("data-price"));

      returnItems.push({
        id: productId,
        name: products.find((p) => p.id == productId).name,
        quantity: quantity,
        price: price,
      });
    }
  });

  if (returnItems.length === 0) {
    alert("يرجى تحديد كميات للمنتجات المرتجعة");
    return;
  }

  // إنشاء سجل مرتجع
  const returnRecord = {
    id: Date.now(),
    date: new Date().toISOString(),
    invoiceId: invoiceId,
    items: returnItems,
    total: returnItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    ),
  };

  returns.push(returnRecord);

  // تحديث كمية المنتجات
  returnItems.forEach((item) => {
    const product = products.find((p) => p.id == item.id);
    if (product) {
      product.quantity += item.quantity;
    }
  });

  // حفظ البيانات
  saveData();

  alert("تم معالجة المرتجع بنجاح");

  // إعادة تعيين النموذج
  document.getElementById("invoiceSelect").value = "";
  document.getElementById("returnItems").innerHTML = "";
  document.getElementById("returnTotal").textContent = "0 ر.س";

  // تحديث الواجهة
  updateUI();
}

// تصفية المنتجات
function filterProducts(searchTerm) {
  const productsGrid = document.getElementById("productsGrid");
  productsGrid.innerHTML = "";

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      product.quantity > 0
  );

  filteredProducts.forEach((product) => {
    const productElement = document.createElement("div");
    productElement.className = "product-item";
    productElement.innerHTML = `
            <h4>${product.name}</h4>
            <p>${product.price.toFixed(2)} ر.س</p>
            <p>المتبقي: ${product.quantity}</p>
        `;
    productElement.addEventListener("click", () => addToCart(product));
    productsGrid.appendChild(productElement);
  });
}

// إضافة منتج إلى سلة التسوق
function addToCart(product) {
  // التحقق إذا كان المنتج موجودًا بالفعل في السلة
  const existingItem = cart.find((item) => item.id === product.id);

  if (existingItem) {
    if (existingItem.quantity < product.quantity) {
      existingItem.quantity += 1;
    } else {
      alert("لا توجد كمية كافية من هذا المنتج");
    }
  } else {
    if (product.quantity > 0) {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
      });
    } else {
      alert("لا توجد كمية كافية من هذا المنتج");
    }
  }

  updateCart();
}

// تحديث سلة التسوق
function updateCart() {
  const cartItems = document.getElementById("cartItems");
  cartItems.innerHTML = "";

  cart.forEach((item) => {
    const cartItem = document.createElement("div");
    cartItem.className = "cart-item";
    cartItem.innerHTML = `
            <div>
                <h4>${item.name}</h4>
                <p>${item.price.toFixed(2)} ر.س × ${item.quantity}</p>
            </div>
            <div>
                <span>${(item.price * item.quantity).toFixed(2)} ر.س</span>
                <button class="btn btn-sm" onclick="removeFromCart(${
                  item.id
                })" style="margin-right: 0.5rem;">إزالة</button>
            </div>
        `;
    cartItems.appendChild(cartItem);
  });

  updateCartSummary();
}

// إزالة منتج من سلة التسوق
function removeFromCart(productId) {
  const itemIndex = cart.findIndex((item) => item.id === productId);

  if (itemIndex !== -1) {
    if (cart[itemIndex].quantity > 1) {
      cart[itemIndex].quantity -= 1;
    } else {
      cart.splice(itemIndex, 1);
    }
  }

  updateCart();
}

// تحديث ملخص سلة التسوق
function updateCartSummary() {
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const tax = subtotal * 0.15; // ضريبة 15%
  const total = subtotal + tax;

  document.getElementById("cartTotal").textContent =
    subtotal.toFixed(2) + " ر.س";
  document.getElementById("cartTax").textContent = tax.toFixed(2) + " ر.س";
  document.getElementById("cartGrandTotal").textContent =
    total.toFixed(2) + " ر.س";
}

// إتمام عملية البيع
function checkout() {
  if (cart.length === 0) {
    alert("السلة فارغة. أضف منتجات أولاً");
    return;
  }

  // الحصول على العميل المحدد
  const customerId = document.getElementById("customerSelect").value;
  let customerName = "";

  if (customerId) {
    const customer = customers.find((c) => c.id == customerId);
    if (customer) {
      customerName = customer.name;
      customer.purchases += 1;
    }
  }

  // إنشاء فاتورة جديدة
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const tax = subtotal * 0.15;
  const total = subtotal + tax;

  const invoice = {
    id: Date.now(),
    date: new Date().toISOString(),
    customer: customerName,
    items: [...cart],
    subtotal: subtotal,
    tax: tax,
    total: total,
    paid: true,
  };

  invoices.push(invoice);

  // تحديث كمية المنتجات
  cart.forEach((cartItem) => {
    const product = products.find((p) => p.id === cartItem.id);
    if (product) {
      product.quantity -= cartItem.quantity;
    }
  });

  // حفظ البيانات
  saveData();

  // تفريغ السلة
  cart = [];
  updateCart();

  // عرض الفاتورة
  showInvoice(invoice);

  // تحديث الواجهة
  updateUI();
}

// عرض الفاتورة
function showInvoice(invoice) {
  document.getElementById("invoiceNumber").textContent = invoice.id;
  document.getElementById("invoiceDate").textContent = new Date(
    invoice.date
  ).toLocaleDateString("ar-SA");
  document.getElementById("invoiceCustomer").textContent =
    invoice.customer || "عميل نقدي";

  const invoiceItems = document.getElementById("invoiceItems");
  invoiceItems.innerHTML = "";

  invoice.items.forEach((item) => {
    const row = document.createElement("tr");
    row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>${item.price.toFixed(2)} ر.س</td>
            <td>${(item.price * item.quantity).toFixed(2)} ر.س</td>
        `;
    invoiceItems.appendChild(row);
  });

  document.getElementById("invoiceSubtotal").textContent =
    invoice.subtotal.toFixed(2) + " ر.س";
  document.getElementById("invoiceTax").textContent =
    invoice.tax.toFixed(2) + " ر.س";
  document.getElementById("invoiceTotal").textContent =
    invoice.total.toFixed(2) + " ر.س";

  openModal("invoiceModal");
}

// طباعة الفاتورة
function printInvoice() {
  const printContent = document.querySelector(".invoice-print");
  const originalContents = document.body.innerHTML;

  document.body.innerHTML = printContent.innerHTML;
  window.print();
  document.body.innerHTML = originalContents;

  // إعادة تحميل الصفحة للحفاظ على حالة التطبيق
  window.location.reload();
}

// إنشاء نسخة احتياطية
function createBackup() {
  const backupData = {
    products: products,
    customers: customers,
    invoices: invoices,
    returns: returns,
    users: users,
    backupDate: new Date().toISOString(),
  };

  const dataStr = JSON.stringify(backupData);
  const dataUri =
    "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);

  const exportFileDefaultName = `pos-backup-${new Date()
    .toISOString()
    .slice(0, 10)}.json`;

  const linkElement = document.createElement("a");
  linkElement.setAttribute("href", dataUri);
  linkElement.setAttribute("download", exportFileDefaultName);
  linkElement.click();

  alert("تم إنشاء النسخة الاحتياطية بنجاح");
}

// استعادة نسخة احتياطية
function restoreBackup(file) {
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const backupData = JSON.parse(e.target.result);

      // التحقق من صحة بيانات النسخة الاحتياطية
      if (
        !backupData.products ||
        !backupData.customers ||
        !backupData.invoices ||
        !backupData.users
      ) {
        throw new Error("ملف النسخة الاحتياطية غير صالح");
      }

      if (
        confirm(
          "هل أنت متأكد من استعادة النسخة الاحتياطية؟ سيتم استبدال جميع البيانات الحالية."
        )
      ) {
        // استعادة البيانات
        products = backupData.products;
        customers = backupData.customers;
        invoices = backupData.invoices;
        returns = backupData.returns || [];
        users = backupData.users;

        // حفظ البيانات
        saveData();

        // تحديث الواجهة
        updateUI();

        alert("تم استعادة النسخة الاحتياطية بنجاح");
      }
    } catch (error) {
      alert("حدث خطأ أثناء استعادة النسخة الاحتياطية: " + error.message);
    }
  };
  reader.readAsText(file);
}

// عرض فاتورة محددة
function viewInvoice(invoiceId) {
  const invoice = invoices.find((inv) => inv.id === invoiceId);
  if (invoice) {
    showInvoice(invoice);
  }
}

// تعديل منتج
function editProduct(productId) {
  const product = products.find((p) => p.id === productId);
  if (product) {
    document.getElementById("productName").value = product.name;
    document.getElementById("productPrice").value = product.price;
    document.getElementById("productQuantity").value = product.quantity;
    document.getElementById("productCategory").value = product.category || "";

    // تخزين معرف المنتج لتعديله لاحقًا
    document.getElementById("productForm").dataset.editId = productId;

    openModal("productModal");
  }
}

// حذف منتج
function deleteProduct(productId) {
  if (confirm("هل أنت متأكد من حذف هذا المنتج؟")) {
    products = products.filter((p) => p.id !== productId);
    saveData();
    updateProductsTable();
    loadProductsForSale();
  }
}

// تعديل عميل
function editCustomer(customerId) {
  const customer = customers.find((c) => c.id === customerId);
  if (customer) {
    document.getElementById("customerName").value = customer.name;
    document.getElementById("customerPhone").value = customer.phone || "";
    document.getElementById("customerEmail").value = customer.email || "";

    // تخزين معرف العميل لتعديله لاحقًا
    document.getElementById("customerForm").dataset.editId = customerId;

    openModal("customerModal");
  }
}

// حذف عميل
function deleteCustomer(customerId) {
  if (confirm("هل أنت متأكد من حذف هذا العميل؟")) {
    customers = customers.filter((c) => c.id !== customerId);
    saveData();
    updateCustomersTable();
    updateCustomerSelect();
  }
}

// تعديل مستخدم
function editUser(userId) {
  const user = users.find((u) => u.id === userId);
  if (user) {
    document.getElementById("userName").value = user.username;
    document.getElementById("userEmail").value = user.email;
    document.getElementById("userRole").value = user.role;
    document.getElementById("userPassword").value = "";

    // تخزين معرف المستخدم لتعديله لاحقًا
    document.getElementById("userForm").dataset.editId = userId;

    openModal("userModal");
  }
}

// تفعيل/تعطيل مستخدم
function toggleUser(userId) {
  const user = users.find((u) => u.id === userId);
  if (user) {
    user.active = !user.active;
    saveData();
    updateUsersTable();
  }
}

// دالة مساعدة للتنسيق الرقمي
function formatNumber(num) {
  return new Intl.NumberFormat("ar-SA").format(num);
}
