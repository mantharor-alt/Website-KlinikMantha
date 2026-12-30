
// =============================================
// KONFIGURASI LOGIN ADMIN
// =============================================

const ADMIN_PASSWORD = "Mantha123!";
const EMAIL_DOMAIN = "@klinikMantha.ac.id";

// Harus sama dengan STORAGE_KEY pada script pasien
const STORAGE_KEY = "klinikPatients";


// =============================================
// MENGAMBIL ELEMEN HTML
// =============================================

const loginPage = document.getElementById("loginPage");
const adminPage = document.getElementById("adminPage");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

const adminPoli = document.getElementById("adminPoli");
const adminTables = document.getElementById("adminTables");
const adminMessage = document.getElementById("adminMessage");


// =============================================
// FUNGSI MENAMPILKAN HALAMAN
// =============================================

function showAdminDashboard() {

    loginPage.style.display = "none";

    adminPage.classList.add("admin-active");

    updateAdmin();
}


function showLoginPage() {

    adminPage.classList.remove("admin-active");

    loginPage.style.display = "flex";

}


// =============================================
// PROSES LOGIN ADMIN
// =============================================

loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const username = document
        .getElementById("username")
        .value
        .trim();

    const password = document
        .getElementById("password")
        .value;


    // Memeriksa format username
    if (!username.toLowerCase().endsWith(EMAIL_DOMAIN.toLowerCase())) {

        loginError.textContent =
            "Username harus menggunakan email @klinikMantha.ac.id";

        return;
    }


    // Memeriksa password
    if (password !== ADMIN_PASSWORD) {

        loginError.textContent =
            "Password yang kamu masukkan salah.";

        return;
    }


    // Login berhasil
    loginError.textContent = "";

    loginForm.reset();

    showAdminDashboard();

});


// =============================================
// PROSES LOGOUT ADMIN
// =============================================

document.getElementById("logoutButton").addEventListener("click", function() {

    loginForm.reset();

    loginError.textContent = "";

    adminMessage.textContent = "";

    showLoginPage();

});


// =============================================
// WAJIB LOGIN SETIAP MEMBUKA HALAMAN ADMIN
// =============================================

// Tidak menggunakan sesi login sebelumnya.
// Setiap membuka admin.html harus login kembali.

showLoginPage();


// =============================================
// MENGAMBIL DATA PASIEN DARI LOCAL STORAGE
// =============================================

function getPatients() {

    try {

        const data = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        return Array.isArray(data) ? data : [];

    } catch (error) {

        console.error(
            "Data antrian tidak dapat dibaca:",
            error
        );

        return [];

    }

}


// =============================================
// MENYIMPAN DATA PASIEN KE LOCAL STORAGE
// =============================================

function savePatients(patients) {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(patients)
    );

}


// =============================================
// MEMPERBARUI DASHBOARD
// =============================================

function updateAdmin() {

    const patients = getPatients();

    const total = patients.length;

    const waiting = patients.filter(
        patient => patient.status === "Menunggu"
    ).length;

    const finished = patients.filter(
        patient => patient.status === "Selesai"
    ).length;

    const called = patients.filter(
        patient => patient.status === "Dipanggil"
    ).length;


    document.getElementById("totalQueue").textContent = total;

    document.getElementById("waitingQueue").textContent = waiting;

    document.getElementById("finishedQueue").textContent = finished;

    document.getElementById("calledQueue").textContent = called;


    updateCurrentQueue();

    updateQueueTables();

}


// =============================================
// MENAMPILKAN PASIEN YANG SEDANG DIPANGGIL
// =============================================

function updateCurrentQueue() {

    const patients = getPatients();

    const poli = adminPoli.value;


    const currentPatient = patients.find(patient =>

        patient.poli === poli &&
        patient.status === "Dipanggil"

    );


    if (currentPatient) {

        document.getElementById("currentNumber").textContent =
            currentPatient.number || "-";

        document.getElementById("currentPatient").textContent =
            currentPatient.name || "-";

    } else {

        document.getElementById("currentNumber").textContent = "-";

        document.getElementById("currentPatient").textContent =
            "Belum ada pasien dipanggil";

    }

}


// =============================================
// MEMANGGIL ANTRIAN BERIKUTNYA
// =============================================

document.getElementById("callButton").addEventListener("click", function() {

    const patients = getPatients();

    const poli = adminPoli.value;


    // Memeriksa pasien yang sedang dipanggil
    const current = patients.find(patient =>

        patient.poli === poli &&
        patient.status === "Dipanggil"

    );


    if (current) {

        adminMessage.textContent =
            "Selesaikan atau lewati antrian yang sedang dipanggil terlebih dahulu.";

        return;

    }


    // Mengambil pasien yang masih menunggu
    const nextPatient = patients

        .filter(patient =>

            patient.poli === poli &&
            patient.status === "Menunggu"

        )

        .sort((a, b) => {

            const dateA = new Date(a.date || 0);

            const dateB = new Date(b.date || 0);

            return dateA - dateB;

        })[0];


    if (!nextPatient) {

        adminMessage.textContent =
            "Tidak ada pasien yang sedang menunggu di poli ini.";

        return;

    }


    // Mengubah status menjadi dipanggil
    nextPatient.status = "Dipanggil";


    savePatients(patients);


    adminMessage.textContent =
        "Pasien " + nextPatient.name + " berhasil dipanggil.";


    updateAdmin();

});


// =============================================
// MENYELESAIKAN ANTRIAN
// =============================================

document.getElementById("finishButton").addEventListener("click", function() {

    const patients = getPatients();

    const poli = adminPoli.value;


    const currentPatient = patients.find(patient =>

        patient.poli === poli &&
        patient.status === "Dipanggil"

    );


    if (!currentPatient) {

        adminMessage.textContent =
            "Belum ada pasien yang sedang dipanggil.";

        return;

    }


    // Mengubah status menjadi selesai
    currentPatient.status = "Selesai";


    savePatients(patients);


    adminMessage.textContent =
        "Antrian " + currentPatient.number + " berhasil diselesaikan.";


    updateAdmin();

});


// =============================================
// MELEWATI ANTRIAN
// =============================================

document.getElementById("skipButton").addEventListener("click", function() {

    const patients = getPatients();

    const poli = adminPoli.value;


    const currentPatient = patients.find(patient =>

        patient.poli === poli &&
        patient.status === "Dipanggil"

    );


    if (!currentPatient) {

        adminMessage.textContent =
            "Tidak ada antrian yang sedang dipanggil.";

        return;

    }


    // Mengubah status menjadi dilewati
    currentPatient.status = "Dilewati";


    savePatients(patients);


    adminMessage.textContent =
        "Antrian " + currentPatient.number + " berhasil dilewati.";


    updateAdmin();

});


// =============================================
// MENGAMANKAN TEKS YANG DITAMPILKAN DI TABEL
// =============================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function(char) {

        return {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"

        }[char];

    });

}


// =============================================
// MENAMPILKAN TABEL SELURUH ANTRIAN
// =============================================

function updateQueueTables() {

    const patients = getPatients();


    // Jika belum ada data pasien
    if (patients.length === 0) {

        adminTables.innerHTML = `

            <tr>
                <td colspan="6" class="empty-data">
                    Belum ada data antrian.
                </td>
            </tr>

        `;

        return;

    }


    // Mengurutkan berdasarkan waktu pendaftaran
    patients.sort((a, b) =>

        new Date(a.date || 0) - new Date(b.date || 0)

    );


    adminTables.innerHTML = patients.map((patient, index) => {


        // Menentukan warna status
        let statusClass = "status-menunggu";


        if (patient.status === "Dipanggil") {

            statusClass = "status-dipanggil";

        } else if (patient.status === "Selesai") {

            statusClass = "status-selesai";

        } else if (patient.status === "Dilewati") {

            statusClass = "status-dilewati";

        }


        // Mengubah format tanggal tujuan
        let visitDate = "-";

        if (patient.visitDate) {

            const date = new Date(
                patient.visitDate + "T00:00:00"
            );

            if (!isNaN(date.getTime())) {

                visitDate = date.toLocaleDateString("id-ID", {

                    day: "2-digit",
                    month: "long",
                    year: "numeric"

                });

            }

        }


        return `

            <tr>

                <td>${index + 1}</td>

                <td>
                    <strong>${escapeHTML(patient.number)}</strong>
                </td>

                <td>${escapeHTML(patient.name)}</td>

                <td>${escapeHTML(patient.poli)}</td>

                <td>${escapeHTML(visitDate)}</td>

                <td>
                    <span class="status ${statusClass}">
                        ${escapeHTML(patient.status)}
                    </span>
                </td>

            </tr>

        `;

    }).join("");

}


// =============================================
// PERUBAHAN PILIHAN POLI
// =============================================

adminPoli.addEventListener("change", function() {

    adminMessage.textContent = "";

    updateCurrentQueue();

});


// =============================================
// TOMBOL PERBARUI DATA
// =============================================

document.getElementById("refreshButton").addEventListener("click", function() {

    updateAdmin();

    adminMessage.textContent =
        "Data antrian berhasil diperbarui.";

});


// =============================================
// MEMPERBARUI DATA OTOMATIS
// =============================================

window.addEventListener("storage", function(event) {

    if (event.key === STORAGE_KEY) {

        updateAdmin();

    }

});

document.getElementById("exportCurrentButton")
    .addEventListener("click", function() {

        const selectedPoli =
            document.getElementById("exportPoli").value;

        let patients = getPatients();

        // Jika memilih poli tertentu
        if (selectedPoli !== "Semua") {
            patients = patients.filter(patient =>
                patient.poli === selectedPoli
            );
        }

        // Menentukan nama file
        const filename =
            selectedPoli === "Semua"
            ? "Data_Antrean_Semua_Poli.csv"
            : "Data_Antrean_Poli_" + selectedPoli + ".csv";

        exportCSV(patients, filename);
    });

    // =============================================
// EKSPOR DATA ANTRIAN KE FILE CSV
// =============================================

function exportCSV(patients, filename) {

    if (patients.length === 0) {
        adminMessage.textContent = "Tidak ada data antrian untuk diekspor.";
        return;
    }

    // Mengamankan isi setiap kolom CSV
    function toCell(value) {
        let text = String(value ?? "");

        // Mencegah teks dijalankan sebagai rumus di Excel
        if (/^[=+\-@\t\r]/.test(text)) {
            text = "'" + text;
        }

        return '"' + text.replace(/"/g, '""') + '"';
    }

    const header = [
        "No.", "Nomor Antrian", "Nama Pasien",
        "Poli", "Tanggal Tujuan", "Status"
    ];

    // Urutan sama dengan tabel: berdasarkan waktu pendaftaran
    const rows = [...patients]
        .sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0))
        .map((patient, index) => {

            let visitDate = "";

            if (patient.visitDate) {
                const date = new Date(patient.visitDate + "T00:00:00");

                if (!isNaN(date.getTime())) {
                    visitDate = date.toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric"
                    });
                }
            }

            return [
                index + 1, patient.number, patient.name,
                patient.poli, visitDate, patient.status
            ];
        });

    // Pemisah titik koma agar kolom rapi di Excel berbahasa Indonesia
    const csv = [header, ...rows]
        .map(row => row.map(toCell).join(";"))
        .join("\r\n");

    // "\uFEFF" membuat Excel membaca karakter UTF-8 dengan benar
    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    adminMessage.textContent = "File " + filename + " berhasil diunduh.";
}
