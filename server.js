require("dotenv").config();
const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
const DB_NAME = process.env.DB_NAME || "okul_db";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

let ogrencilerCollection;

// LISTELE (READ)
app.get("/api/ogrenciler", async (req, res) => {
  try {
    const liste = await ogrencilerCollection.find({}).toArray();
    res.json(liste);
  } catch (err) {
    res.status(500).json({ hata: "Kayıtlar alınamadı.", detay: err.message });
  }
});

// EKLE (CREATE)
app.post("/api/ogrenciler", async (req, res) => {
  try {
    const { ad, soyad, numara, bolum } = req.body;
    if (!ad || !soyad || !numara || !bolum) {
      return res.status(400).json({ hata: "Tüm alanlar zorunludur." });
    }

    const yeniKayit = {
      ad: ad.trim(),
      soyad: soyad.trim(),
      numara: numara.trim(),
      bolum: bolum.trim(),
      olusturmaTarihi: new Date(),
    };

    const sonuc = await ogrencilerCollection.insertOne(yeniKayit);
    res.status(201).json({ _id: sonuc.insertedId, ...yeniKayit });
  } catch (err) {
    res.status(500).json({ hata: "Kayıt eklenemedi.", detay: err.message });
  }
});

// GUNCELLE (UPDATE)
app.put("/api/ogrenciler/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ hata: "Geçersiz ID formatı." });
    }

    const { ad, soyad, numara, bolum } = req.body;
    if (!ad || !soyad || !numara || !bolum) {
      return res.status(400).json({ hata: "Tüm alanlar zorunludur." });
    }

    const sonuc = await ogrencilerCollection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          ad: ad.trim(),
          soyad: soyad.trim(),
          numara: numara.trim(),
          bolum: bolum.trim(),
        },
      }
    );

    if (sonuc.matchedCount === 0) {
      return res.status(404).json({ hata: "Kayıt bulunamadı." });
    }

    res.json({ mesaj: "Kayıt güncellendi." });
  } catch (err) {
    res.status(500).json({ hata: "Kayıt güncellenemedi.", detay: err.message });
  }
});

// SIL (DELETE)
app.delete("/api/ogrenciler/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ hata: "Geçersiz ID formatı." });
    }

    const sonuc = await ogrencilerCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (sonuc.deletedCount === 0) {
      return res.status(404).json({ hata: "Kayıt bulunamadı." });
    }

    res.json({ mesaj: "Kayıt silindi." });
  } catch (err) {
    res.status(500).json({ hata: "Kayıt silinemedi.", detay: err.message });
  }
});

async function baslat() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  console.log("MongoDB bağlantısı başarılı.");

  const db = client.db(DB_NAME);
  ogrencilerCollection = db.collection("ogrenciler");

  app.listen(PORT, () => {
    console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
  });
}

baslat().catch((err) => {
  console.error("Başlatma hatası:", err);
  process.exit(1);
});
