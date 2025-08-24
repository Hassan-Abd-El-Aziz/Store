// تحميل الرسوم البيانية
function loadCharts() {
  loadSalesChart();
  loadProductsChart();
}

// تحديث الرسم البياني في لوحة التحكم
function updateDashboardChart() {
  const ctx = document.getElementById("dashboardChart").getContext("2d");

  // تجميع المبيعات حسب اليوم لآخر 7 أيام
  const dailySales = {};
  const last7Days = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().slice(0, 10);
    last7Days.push(dateStr);
    dailySales[dateStr] = 0;
  }

  invoices.forEach((invoice) => {
    const invoiceDate = new Date(invoice.date).toISOString().slice(0, 10);
    if (dailySales.hasOwnProperty(invoiceDate)) {
      dailySales[invoiceDate] += invoice.total;
    }
  });

  // تحضير البيانات للرسم البياني
  const labels = last7Days.map((date) => {
    const d = new Date(date);
    return d.toLocaleDateString("ar-SA", { weekday: "short", day: "numeric" });
  });
  const data = last7Days.map((date) => dailySales[date]);

  // إنشاء الرسم البياني
  if (window.dashboardChartInstance) {
    window.dashboardChartInstance.destroy();
  }

  window.dashboardChartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: "المبيعات اليومية (ر.س)",
          data: data,
          backgroundColor: "rgba(54, 162, 235, 0.2)",
          borderColor: "rgba(54, 162, 235, 1)",
          borderWidth: 2,
          tension: 0.3,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: "المبيعات خلال آخر 7 أيام",
        },
      },
      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  });
}

// رسم بياني للمبيعات
function loadSalesChart() {
  const ctx = document.getElementById("salesChart").getContext("2d");

  // تجميع المبيعات حسب الشهر
  const monthlySales = {};

  invoices.forEach((invoice) => {
    const date = new Date(invoice.date);
    const monthYear = `${date.getFullYear()}-${date.getMonth() + 1}`;

    if (!monthlySales[monthYear]) {
      monthlySales[monthYear] = 0;
    }

    monthlySales[monthYear] += invoice.total;
  });

  // تحضير البيانات للرسم البياني
  const labels = Object.keys(monthlySales)
    .sort()
    .map((date) => {
      const [year, month] = date.split("-");
      return new Date(year, month - 1).toLocaleDateString("ar-SA", {
        year: "numeric",
        month: "long",
      });
    });
  const data = Object.keys(monthlySales)
    .sort()
    .map((date) => monthlySales[date]);

  // إنشاء الرسم البياني
  new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "المبيعات الشهرية (ر.س)",
          data: data,
          backgroundColor: "rgba(54, 162, 235, 0.7)",
          borderColor: "rgba(54, 162, 235, 1)",
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: "المبيعات الشهرية",
        },
      },
      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  });
}

// رسم بياني دائري للمنتجات الأكثر مبيعًا
function loadProductsChart() {
  const ctx = document.getElementById("productsChart").getContext("2d");

  // حساب كميات المنتجات المباعة
  const productSales = {};

  invoices.forEach((invoice) => {
    invoice.items.forEach((item) => {
      if (!productSales[item.name]) {
        productSales[item.name] = 0;
      }

      productSales[item.name] += item.quantity;
    });
  });

  // تحضير البيانات للرسم البياني
  const productNames = Object.keys(productSales);
  const salesData = Object.values(productSales);

  // أخذ أفضل 5 منتجات مبيعًا
  const topProducts = productNames
    .map((name, index) => ({ name, sales: salesData[index] }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5);

  const topProductNames = topProducts.map((p) => p.name);
  const topProductSales = topProducts.map((p) => p.sales);

  // ألوان للرسم البياني
  const backgroundColors = [
    "rgba(255, 99, 132, 0.7)",
    "rgba(54, 162, 235, 0.7)",
    "rgba(255, 206, 86, 0.7)",
    "rgba(75, 192, 192, 0.7)",
    "rgba(153, 102, 255, 0.7)",
  ];

  // إنشاء الرسم البياني الدائري
  new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: topProductNames,
      datasets: [
        {
          data: topProductSales,
          backgroundColor: backgroundColors,
          borderColor: backgroundColors.map((color) =>
            color.replace("0.7", "1")
          ),
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: "أفضل 5 منتجات مبيعًا",
        },
        legend: {
          position: "bottom",
        },
      },
    },
  });
}
