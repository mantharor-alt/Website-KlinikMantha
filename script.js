
// =====================================================
// 1. DATA AWAL SISTEM
// =====================================================

// Daftar poli dan kode masing-masing poli.

const poliData = {
    Umum: {
        kode: "A",
        current: "A-003"
    },

    Gigi: {
        kode: "B",
        current: "B-002"
    },

    Anak: {
        kode: "C",
        current: "C-001"
    }
};

// Data simulasi awal pasien.

const initialPatients = [
    { number: "A-001", name: "Rina", phone: "081111111111", poli: "Umum", status: "Selesai" },
    { number: "A-002", name: "Fajar", phone: "081222222222", poli: "Umum", status: "Dilewati" },
    { number: "A-003", name: "Dewi", phone: "081333333333", poli: "Umum", status: "Dipanggil" },
    { number: "A-004", name: "Agus", phone: "081444444444", poli: "Umum", status: "Menunggu" },
    { number: "A-006", name: "Maya", phone: "081555555555", poli: "Umum", status: "Menunggu" },
    { number: "A-007", name: "Sinta", phone: "081666666666", poli: "Umum", status: "Menunggu" },
    { number: "A-008", name: "Nadia", phone: "081777777777", poli: "Umum", status: "Menunggu" },
    { number: "B-001", name: "Hana", phone: "082111111111", poli: "Gigi", status: "Selesai" },
    { number: "B-002", name: "Dina", phone: "082222222222", poli: "Gigi", status: "Dipanggil" },
    { number: "B-003", name: "Tina", phone: "082333333333", poli: "Gigi", status: "Menunggu" },
    { number: "B-004", name: "Irma", phone: "082444444444", poli: "Gigi", status: "Menunggu" },
    { number: "C-001", name: "Siska", phone: "083111111111", poli: "Anak", status: "Dipanggil" }
];

// Mengambil data dari localStorage.
// Jika belum ada, gunakan data simulasi awal.

let patients = JSON.parse(localStorage.getItem("klinikPatients"));

if (!patients) {
    patients = initialPatients;
    saveData();
}

// Menyimpan data ke localStorage.

function saveData() {
    localStorage.setItem("klinikPatients", JSON.stringify(patients));
}

// Menyimpan informasi tiket terakhir yang dibuat.

let latestTicket = null;

// =====================================================
// 2. NAVIGASI HALAMAN
// =====================================================

function showPage(pageName) {

    // Semua halaman disembunyikan terlebih dahulu.

    const pages = [
        "homePage",
        "takeQueuePage",
        "ticketPage",
        "statusPage",
        "adminPage"
    ];

    pages.forEach(id => {
        document.getElementById(id).classList.add("hidden");
    });

    // Tampilkan halaman yang dipilih.

    const selectedPage = document.getElementById(pageName + "Page");

    if (selectedPage) {
        selectedPage.classList.remove("hidden");
    }

    // Atur navbar aktif.

    document.getElementById("navHome").classList.remove("active");
    document.getElementById("navStatus").classList.remove("active");

    if (pageName === "home") {
        document.getElementById("navHome").classList.add("active");
    }

    if (pageName === "status") {
        document.getElementById("navStatus").classList.add("active");
    }

    // Perbarui tampilan sesuai halaman.

    if (pageName === "home") {
        updateHome();
    }

    if (pageName === "takeQueue") {
        updateFormQueue();
    }

    if (pageName === "status") {
        updateQueueTables();
    }

    if (pageName === "admin") {
        updateAdmin();
    }

    window.scrollTo(0, 0);
}

// =====================================================
// 3. MENGHITUNG NOMOR ANTRIAN OTOMATIS
// =====================================================

function generateQueueNumber(poli) {

    const kode = poliData[poli].kode;

    // Ambil seluruh pasien dari poli yang dipilih.

    const queue = patients.filter(patient => {
        return patient.poli === poli;
    });

    // Cari nomor terbesar yang pernah digunakan.

    let maxNumber = 0;

    queue.forEach(patient => {

        const number = parseInt(patient.number.split("-")[1]);

        if (number > maxNumber) {
            maxNumber = number;
        }

    });

    // Tambahkan satu nomor.

    const nextNumber = maxNumber + 1;

    return kode + "-" + String(nextNumber).padStart(3, "0");
}

// =====================================================
// 4. MENGHITUNG JUMLAH ANTRIAN
// =====================================================

function getWaitingCount(poli) {

    return patients.filter(patient => {
        return patient.poli === poli &&
               patient.status === "Menunggu";
    }).length;

}

// Mencari nomor yang sedang dipanggil.

function getCurrentNumber(poli) {

    const current = patients.find(patient => {
        return patient.poli === poli &&
               patient.status === "Dipanggil";
    });

    return current ? current.number : "-";
}

// Menghitung pasien yang berada di depan pasien tertentu.

function getPatientsAhead(patient) {

    if (patient.status !== "Menunggu") {
        return 0;
    }

    const queue = patients.filter(item => {
        return item.poli === patient.poli;
    });

    const waitingQueue = queue.filter(item => {
        return item.status === "Menunggu";
    });

    const currentIndex = waitingQueue.findIndex(item => {
        return item.number === patient.number;
    });

    return currentIndex < 0 ? 0 : currentIndex;
}

// Estimasi waktu tunggu.
// Simulasi: satu pasien membutuhkan sekitar 10 menit.

function getEstimate(patient) {

    if (patient.status === "Dipanggil") {
        return 0;
    }

    if (patient.status === "Selesai" ||
        patient.status === "Dilewati") {
        return 0;
    }

    return getPatientsAhead(patient) * 10;
}

// =====================================================
// 5. MENAMPILKAN DATA BERANDA
// =====================================================

function updateHome() {

    const polis = ["Umum", "Gigi", "Anak"];

    polis.forEach(poli => {

        const suffix = poli;
        const current = getCurrentNumber(poli);
        const waiting = getWaitingCount(poli);

        document.getElementById("home" + suffix).textContent = current;

        document.getElementById("count" + suffix).textContent = waiting;

    });

}

// =====================================================
// 6. MENAMPILKAN INFORMASI ANTRIAN DI FORMULIR
// =====================================================

function updateFormQueue() {

    ["Umum", "Gigi", "Anak"].forEach(poli => {

        const waiting = getWaitingCount(poli);

        document.getElementById("form" + poli).textContent =
            waiting + " orang sedang menunggu";

    });

}

// =====================================================
// 7. PROSES PENGAMBILAN NOMOR ANTRIAN
// =====================================================

document.getElementById("queueForm").addEventListener("submit", function(event) {

    // Mencegah halaman refresh saat formulir dikirim.

    event.preventDefault();

    // Mengambil nilai dari formulir.

    const name = document.getElementById("patientName").value.trim();
    const nik = document.getElementById("patientNIK").value.trim();
    const phone = document.getElementById("patientPhone").value.trim();
    const visitDate = document.getElementById("patientDate").value;
    const selectedPoli = document.querySelector('input[name="poli"]:checked');

    if (!selectedPoli) {
        alert("Silakan pilih poli terlebih dahulu.");
        return;
    }

    const poli = selectedPoli.value;

    if (!/^\d{16}$/.test(nik)) {
    alert("NIK harus terdiri dari tepat 16 digit angka.");
    return;
}

if (!/^08\d{8,13}$/.test(phone)) {
    alert("Nomor HP harus diawali 08 dan terdiri dari 10-15 digit.");
    return;
}

const today = new Date();
today.setHours(0, 0, 0, 0);

const selectedDate = new Date(visitDate + "T00:00:00");

if (!visitDate || selectedDate < today) {
    alert("Tanggal tujuan tidak boleh sebelum hari ini.");
    return;
}
    // Membuat nomor antrian otomatis.

    const queueNumber = generateQueueNumber(poli);

    // Membuat data pasien baru.

    const newPatient = {
    number: queueNumber,
    name: name,
    nik: nik,
    phone: phone,
    visitDate: visitDate,
    poli: poli,
    status: "Menunggu",
    date: new Date().toISOString()
};

    // Memasukkan pasien ke dalam daftar antrian.

    patients.push(newPatient);

    // Menyimpan data.

    saveData();

    // Menampilkan tiket.

    latestTicket = newPatient;

    displayTicket(newPatient);

    showPage("ticket");

    // Mengosongkan formulir.

    this.reset();

});

// =====================================================
// 8. MENAMPILKAN TIKET BERHASIL
// =====================================================

function displayTicket(patient) {

    const date = new Date(patient.date);

    const formattedDate = date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });

    const formattedTime = date.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit"
    });

    document.getElementById("ticketNumber").textContent = patient.number;

    document.getElementById("ticketName").textContent = patient.name;

    document.getElementById("ticketPoli").textContent = "Poli " + patient.poli;

    document.getElementById("ticketDate").textContent =
        formattedDate + " · " + formattedTime + " WIB";

    document.getElementById("ticketAhead").textContent =
        getPatientsAhead(patient) + " orang";

    document.getElementById("ticketEstimate").textContent =
        "±" + getEstimate(patient) + " menit";

}

// =====================================================
// 9. MENCARI STATUS ANTRIAN
// =====================================================

document.getElementById("searchForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const ticketNumber = document.getElementById("searchTicket")
        .value.trim().toUpperCase();

    searchQueue(ticketNumber);

});

// Fungsi untuk tombol contoh nomor tiket.

function searchExample(number) {

    document.getElementById("searchTicket").value = number;

    searchQueue(number);

}

// Fungsi utama pencarian.

function searchQueue(number) {

    const message = document.getElementById("searchMessage");

    const result = document.getElementById("statusResult");

    // Cari pasien berdasarkan nomor tiket.

    const patient = patients.find(item => {
        return item.number.toUpperCase() === number.toUpperCase();
    });

    // Jika nomor tidak ditemukan.

    if (!patient) {

        result.classList.add("hidden");

        message.textContent = "Nomor tiket tidak ditemukan. Silakan periksa kembali nomor Anda.";

        message.classList.remove("hidden");

        return;
    }

    // Jika ditemukan.

    message.classList.add("hidden");

    result.classList.remove("hidden");

    // Ambil informasi pasien.

    const ahead = getPatientsAhead(patient);

    const estimate = getEstimate(patient);

    const current = getCurrentNumber(patient.poli);

    // Tampilkan data tiket.

    document.getElementById("statusNumber").textContent = patient.number;

    document.getElementById("statusName").textContent = patient.name;

    document.getElementById("statusPoli").textContent = "Poli " + patient.poli;

    document.getElementById("statusAhead").textContent = ahead + " orang";

    document.getElementById("statusEstimate").textContent =
        "±" + estimate + " menit";

    // Atur badge status.

    const badge = document.getElementById("statusBadge");

    badge.textContent = patient.status.toUpperCase();

    badge.className = "status-badge";

    if (patient.status === "Menunggu") {
        badge.classList.add("waiting");
    }

    else if (patient.status === "Dipanggil") {
        badge.classList.add("called");
    }

    else if (patient.status === "Selesai") {
        badge.classList.add("done");
    }

    else {
        badge.classList.add("skipped");
    }

    // Mengatur progress bar.

    const progress = document.getElementById("progressBar");

    if (patient.status === "Selesai") {
        progress.style.width = "100%";
    }

    else if (patient.status === "Dipanggil") {
        progress.style.width = "100%";
    }

    else if (patient.status === "Dilewati") {
        progress.style.width = "0%";
    }

    else {

        const total = patients.filter(item => {
            return item.poli === patient.poli &&
                   item.status !== "Dilewati";
        }).length;

        const percentage = total > 0
            ? ((total - ahead) / total) * 100
            : 0;

        progress.style.width = percentage + "%";

    }

    // Tampilkan nomor yang sedang dipanggil.

    document.getElementById("callingNumber").textContent = current;

    document.getElementById("callingPoli").textContent = "Poli " + patient.poli;

}

// =====================================================
// 10. MEMBUAT TABEL ANTRIAN HARI INI
// =====================================================

function updateQueueTables() {

    const container = document.getElementById("queueTables");

    container.innerHTML = "";

    const polis = ["Umum", "Gigi", "Anak"];

    polis.forEach(poli => {

        // Ambil data pasien sesuai poli.

        const queue = patients.filter(patient => {
            return patient.poli === poli;
        });

        // Membuat elemen tabel.

        const tableSection = document.createElement("div");

        tableSection.className = "poli-table";

        let rows = "";

        queue.forEach((patient, index) => {

            let statusClass = "waiting";

            if (patient.status === "Dipanggil") {
                statusClass = "called";
            }

            else if (patient.status === "Selesai") {
                statusClass = "done";
            }

            else if (patient.status === "Dilewati") {
                statusClass = "skipped";
            }

            // Menyamarkan nama pasien.

            const maskedName = patient.name.length <= 2
                ? patient.name
                : patient.name.substring(0, 2) + "**";

            // Menandai tiket yang sedang dicari.

            const isLatest = latestTicket &&
                latestTicket.number === patient.number;

            rows += `
                <tr class="${isLatest ? "highlight-row" : ""}">
                    <td>${index + 1}</td>

                    <td>${patient.number}</td>

                    <td>${maskedName}</td>

                    <td>
                        <span class="status-tag ${statusClass}">
                            ${patient.status.toUpperCase()}
                        </span>
                    </td>
                </tr>
            `;

        });

        tableSection.innerHTML = `

            <div class="poli-table-header">

                <span>
                    ${getPoliIcon(poli)} Poli ${poli}
                </span>

                <span class="ticket-count">
                    ${queue.length} tiket
                </span>

            </div>

            <div class="table-wrapper">

                <table>

                    <thead>
                        <tr>
                            <th>No</th>
                            <th>Nomor Tiket</th>
                            <th>Nama (disamarkan)</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${rows || `
                            <tr>
                                <td colspan="4">Belum ada antrian.</td>
                            </tr>
                        `}
                    </tbody>

                </table>

            </div>

        `;

        container.appendChild(tableSection);

    });

}

// Mengambil ikon berdasarkan poli.

function getPoliIcon(poli) {

    if (poli === "Umum") return "🩺";

    if (poli === "Gigi") return "🦷";

    return "👶";

}

// =====================================================
// 11. PANEL PETUGAS
// =====================================================

function updateAdmin() {

    const polis = ["Umum", "Gigi", "Anak"];

    let summary = "";

    polis.forEach(poli => {

        const waiting = getWaitingCount(poli);

        const calling = getCurrentNumber(poli);

        summary += `
            <div class="summary-card">
                <p>Poli ${poli}</p>
                <h2>${waiting} menunggu</h2>
                <small>Sedang dipanggil: ${calling}</small>
            </div>
        `;

    });

    document.getElementById("adminSummary").innerHTML = summary;

    // Tampilkan tabel antrian.

    const oldContainer = document.getElementById("queueTables");

    updateQueueTables();

    document.getElementById("adminTables").innerHTML =
        oldContainer.innerHTML;

}

// Mengambil pasien yang sedang dipanggil pada poli pilihan.

function getCallingPatient(poli) {

    return patients.find(patient => {
        return patient.poli === poli &&
               patient.status === "Dipanggil";
    });

}

// =====================================================
// 12. PETUGAS MEMANGGIL ANTRIAN BERIKUTNYA
// =====================================================

function callNext() {

    const poli = document.getElementById("adminPoli").value;

    const current = getCallingPatient(poli);

    // Jika masih ada pasien yang sedang dipanggil.

    if (current) {

        showAdminMessage(
            "Selesaikan atau lewati antrian yang sedang dipanggil terlebih dahulu."
        );

        return;
    }

    // Ambil pasien menunggu yang paling awal.

    const nextPatient = patients.find(patient => {
        return patient.poli === poli &&
               patient.status === "Menunggu";
    });

    if (!nextPatient) {

        showAdminMessage("Tidak ada pasien yang menunggu di Poli " + poli + ".");

        return;
    }

    // Ubah status pasien.

    nextPatient.status = "Dipanggil";

    saveData();

    showAdminMessage(
        "Nomor " + nextPatient.number + " berhasil dipanggil."
    );

    refreshAll();

}

// =====================================================
// 13. PETUGAS MENYELESAIKAN ANTRIAN
// =====================================================

function finishCurrent() {

    const poli = document.getElementById("adminPoli").value;

    const current = getCallingPatient(poli);

    if (!current) {

        showAdminMessage("Tidak ada pasien yang sedang dipanggil.");

        return;
    }

    current.status = "Selesai";

    saveData();

    showAdminMessage(
        "Nomor " + current.number + " telah selesai dilayani."
    );

    refreshAll();

}

// =====================================================
// 14. PETUGAS MELEWATI ANTRIAN
// =====================================================

function skipCurrent() {

    const poli = document.getElementById("adminPoli").value;

    const current = getCallingPatient(poli);

    if (!current) {

        showAdminMessage("Tidak ada pasien yang sedang dipanggil.");

        return;
    }

    current.status = "Dilewati";

    saveData();

    showAdminMessage(
        "Nomor " + current.number + " berhasil dilewati."
    );

    refreshAll();

}

// Menampilkan pesan pada panel petugas.

function showAdminMessage(message) {

    document.getElementById("adminMessage").textContent = message;

}

// =====================================================
// 15. MEMPERBARUI SELURUH TAMPILAN
// =====================================================

function refreshAll() {

    updateHome();

    updateFormQueue();

    updateQueueTables();

    updateAdmin();

    // Jika sedang melihat status tiket, perbarui juga.

    const searchNumber = document.getElementById("searchTicket").value.trim();

    if (searchNumber) {

        const patient = patients.find(item => {
            return item.number === searchNumber.toUpperCase();
        });

        if (patient) {
            searchQueue(searchNumber);
        }

    }

}

// =====================================================
// 16. MENJALANKAN SISTEM SAAT WEBSITE DIBUKA
// =====================================================

// Tampilkan data beranda.

updateHome();

updateFormQueue();

updateQueueTables();

updateAdmin();

// Mengatur tanggal minimum menjadi hari ini
const patientDate = document.getElementById("patientDate");

if (patientDate) {
    const today = new Date();
    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    patientDate.min = localDate;
}