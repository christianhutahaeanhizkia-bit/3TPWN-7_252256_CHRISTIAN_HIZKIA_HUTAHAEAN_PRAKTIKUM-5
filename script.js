// 1. Ambil elemen yang dibutuhkan
const isiTabel = document.getElementById("isiTabel");
const inputCari = document.getElementById("cari");
const totalBuku = document.getElementById("totalBuku");
const terpilih = document.getElementById("terpilih");

// 2. Hitung baris yang tampil, lalu tulis ke sidebar
function perbaruiTotal() {
    const baris = isiTabel.querySelectorAll("tr:not([hidden])");
    totalBuku.textContent = "Total judul: " + baris.length;
}

perbaruiTotal();

// 3. Cari judul atau penulis saat pengguna mengetik
inputCari.addEventListener("input", function () {
    const kata = inputCari.value.trim().toLowerCase();
    const semuaBaris = isiTabel.querySelectorAll("tr");

    for (let i = 0; i < semuaBaris.length; i++) {
        const judul = semuaBaris[i].cells[0].textContent.toLowerCase();
        const penulis = semuaBaris[i].cells[1].textContent.toLowerCase();
        semuaBaris[i].hidden = !judul.includes(kata) && !penulis.includes(kata);
    }

    perbaruiTotal();
});

// 4. Sorot baris, hapus baris terpilih, dan stok menipis lewat classList
function perbaruiTerpilih() {
    const barisDipilih = isiTabel.querySelectorAll("tr.dipilih");
    if (barisDipilih.length === 0) {
        terpilih.textContent = "Dipilih: -";
    } else if (barisDipilih.length === 1) {
        terpilih.textContent = "Dipilih: " + barisDipilih[0].cells[0].textContent;
    } else {
        terpilih.textContent = "Dipilih: " + barisDipilih.length + " baris";
    }
}

isiTabel.addEventListener("click", function (event) {
    const baris = event.target.closest("tr");
    if (baris === null) {
        return;
    }

    baris.classList.toggle("dipilih");
    perbaruiTerpilih();
});

const tombolMenipis = document.getElementById("tombolMenipis");

tombolMenipis.addEventListener("click", function () {
    const semuaBaris = isiTabel.querySelectorAll("tr");

    for (let i = 0; i < semuaBaris.length; i++) {
        const stok = Number(semuaBaris[i].cells[4].textContent);
        semuaBaris[i].classList.toggle("menipis", stok <= 3);
    }
});

const tombolHapus = document.getElementById("tombolHapus");

tombolHapus.addEventListener("click", function () {
    const barisDipilih = isiTabel.querySelectorAll("tr.dipilih");
    for (let i = 0; i < barisDipilih.length; i++) {
        barisDipilih[i].remove();
    }
    perbaruiTotal();
    perbaruiTerpilih();
});

// 5. Buat baris tabel dari sebuah array
const formBuku = document.getElementById("formBuku");

function buatBaris(data) {
    const baris = document.createElement("tr");

    for (let i = 0; i < data.length; i++) {
        const sel = document.createElement("td");
        sel.textContent = data[i];
        baris.appendChild(sel);
    }

    return baris;
}

// 6. Ambil kolom isian dan kotak pesan
const inputJudul = document.getElementById("judul");
const inputPenulis = document.getElementById("penulis");
const inputTahun = document.getElementById("tahun");
const inputStok = document.getElementById("stok");
const kotakError = document.getElementById("pesanError");
const pesanSukses = document.getElementById("pesanSukses");
const tombolTambah = document.getElementById("tombolTambah");

// 7. Periksa teks: kosong, panjang minimal, duplikat, dan angka pada penulis
function judulSudahAda(nilai) {
    const semuaBaris = isiTabel.querySelectorAll("tr");

    for (let i = 0; i < semuaBaris.length; i++) {
        const judul = semuaBaris[i].cells[0].textContent;

        if (judul.toLowerCase() === nilai.toLowerCase()) {
            return true;
        }
    }

    return false;
}

function cekJudul(nilai) {
    if (nilai === "") {
        return "Judul wajib diisi.";
    }

    if (nilai.length < 3) {
        return "Judul minimal 3 karakter.";
    }

    if (judulSudahAda(nilai)) {
        return "Judul sudah ada di katalog.";
    }

    return "";
}

function cekPenulis(nilai) {
    if (nilai === "") {
        return "Penulis wajib diisi.";
    }

    if (nilai.length < 3) {
        return "Penulis minimal 3 karakter.";
    }

    for (let i = 0; i < nilai.length; i++) {
        if (nilai[i] !== " " && !isNaN(nilai[i])) {
            return "Nama penulis tidak boleh berisi angka.";
        }
    }

    return "";
}

// 8. Periksa angka: bulat, lalu batas nilai
function cekTahun(nilai) {
    const angka = Number(nilai);
    const tahunIni = new Date().getFullYear();

    if (nilai === "") {
        return "Tahun wajib diisi.";
    }

    if (!Number.isInteger(angka)) {
        return "Tahun harus berupa angka bulat.";
    }

    if (angka < 1900 || angka > tahunIni) {
        return "Tahun harus antara 1900 dan " + tahunIni + ".";
    }

    return "";
}

function cekStok(nilai) {
    const angka = Number(nilai);

    if (nilai === "") {
        return "Stok wajib diisi.";
    }

    if (!Number.isInteger(angka)) {
        return "Stok harus berupa angka bulat.";
    }

    if (angka < 0) {
        return "Stok tidak boleh negatif.";
    }

    return "";
}

// 9. Periksa semua kolom dengan satu loop
function validasiForm() {
    const kolom = [
        { input: inputJudul, cek: cekJudul },
        { input: inputPenulis, cek: cekPenulis },
        { input: inputTahun, cek: cekTahun },
        { input: inputStok, cek: cekStok }
    ];
    const daftarError = [];

    for (let i = 0; i < kolom.length; i++) {
        const pesan = kolom[i].cek(kolom[i].input.value.trim());

        kolom[i].input.classList.toggle("salah", pesan !== "");

        if (pesan !== "") {
            daftarError.push(pesan);
        }
    }

    return daftarError;
}

// 10. Tampilkan pesan, tahan pengiriman bila ada error, dan hitung percobaan gagal
let gagalBerturut = 0;

function tampilkanError(daftarError) {
    kotakError.innerHTML = "";

    daftarError.forEach(function (pesan) {
        const item = document.createElement("li");
        item.textContent = pesan;
        kotakError.appendChild(item);
    });
}

formBuku.addEventListener("submit", function (event) {
    event.preventDefault();

    const daftarError = validasiForm();
    tampilkanError(daftarError);

    if (daftarError.length > 0) {
        pesanSukses.textContent = "";
        gagalBerturut++;

        if (gagalBerturut >= 3) {
            tombolTambah.disabled = true;
            const itemKunci = document.createElement("li");
            itemKunci.textContent = "Tombol Tambah dinonaktifkan karena 3 kali gagal berturut-turut. Refresh halaman untuk mencoba lagi.";
            kotakError.appendChild(itemKunci);
        }
        return;
    }

    gagalBerturut = 0;

    const data = [
        inputJudul.value.trim(),
        inputPenulis.value.trim(),
        document.getElementById("kategori").value,
        inputTahun.value.trim(),
        inputStok.value.trim()
    ];

    isiTabel.appendChild(buatBaris(data));
    pesanSukses.textContent = "Buku ditambahkan: " + data[0];
    formBuku.reset();
    perbaruiTotal();
});