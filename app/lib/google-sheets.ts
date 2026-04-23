import { google } from "googleapis";
import fs from "fs";
import path from "path";

// Interface yang sesuai dengan Dashboard
export interface Supplier {
  id: number;
  nama: string;
  pageLink: string;
  barang: string;
  email: string;
  akunTiktok: string;
  hargaIdr: number;
  hargaUsd?: number;
  status: string;
  rating: number;
  sales: number;
  note: string;
  picture: string;
  isBookmarked: boolean;
}

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets.readonly"];

function healPem(key: string) {
  if (!key) return "";
  if (!key.includes("BEGIN PRIVATE KEY")) return key;

  // Jika kunci mengandung \n literal (pasted from env), ganti jadi newline asli
  let cleanedKey = key.replace(/\\n/g, '\n');

  // Jika format sudah benar (multi-line), gunakan apa adanya
  if (cleanedKey.split('\n').filter(line => line.trim()).length > 5) {
    return cleanedKey;
  }

  // Jika format satu baris, susun ulang kembali
  const body = cleanedKey
    .replace(/-----BEGIN PRIVATE KEY-----/, "")
    .replace(/-----END PRIVATE KEY-----/, "")
    .replace(/\s/g, "");

  const lines = body.match(/.{1,64}/g);
  if (!lines) return cleanedKey;

  return `-----BEGIN PRIVATE KEY-----\n${lines.join("\n")}\n-----END PRIVATE KEY-----\n`;
}

async function getSheetsClient() {
  const jsonPath = path.resolve(process.cwd(), "service-account.json");
  let auth: any;

  if (fs.existsSync(jsonPath)) {
    // Cara paling aman jika file JSON tersedia
    const jsonContent = fs.readFileSync(jsonPath, "utf8");
    const credentials = JSON.parse(jsonContent);
    if (credentials.private_key) {
      credentials.private_key = healPem(credentials.private_key);
    }

    auth = new google.auth.GoogleAuth({
      credentials,
      scopes: SCOPES,
    });
  } else {
    // Fallback ke .env.local
    const glEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.replace(/"/g, '').trim();
    const glKeyRaw = process.env.GOOGLE_PRIVATE_KEY?.replace(/"/g, '').trim();

    if (!glEmail || !glKeyRaw) {
      throw new Error("Google Service Account credentials are missing. Please provide service-account.json or environment variables.");
    }

    const glKey = healPem(
      glKeyRaw
        .replace(/\\n/g, "\n")
        .replace(/\\r/g, "")
    );

    auth = new google.auth.JWT({
      email: glEmail,
      key: glKey,
      scopes: SCOPES
    });
  }

  return google.sheets({ version: "v4", auth });
}

export async function getSuppliers(): Promise<Supplier[]> {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID?.replace(/"/g, '').trim();
  const range = "A2:Z"; // Perluas range untuk memastikan semua kolom terbaca

  if (!spreadsheetId) {
    throw new Error("GOOGLE_SHEET_ID is missing in environment variables.");
  }

  try {
    console.log("Fetching from Google Sheets ID:", spreadsheetId);
    const sheets = await getSheetsClient();
    const meta = await sheets.spreadsheets.get({ spreadsheetId });
    const sheetNames = meta.data.sheets?.map((s: any) => s.properties?.title) || [];
    console.log("Found sheets:", sheetNames);

    let rows: any[] | null | undefined = undefined;
    let usedSheet = "";

    // Coba semua sheet sampai ketemu data (atau ambil yang pertama jika semua kosong)
    for (const name of sheetNames) {
      if (!name) continue;
      const res = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: `${name}!A2:Z`,
      });
      if (res.data.values && res.data.values.length > 0) {
        rows = res.data.values;
        usedSheet = name;
        break;
      }
    }

    // Jika tetap tidak ada data, coba range default tanpa nama sheet
    if (!rows) {
      const defaultRes = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: "A2:Z",
      });
      rows = defaultRes.data.values;
      usedSheet = "Default/First";
    }

    console.log(`Using sheet: [${usedSheet}], Rows found: ${rows ? rows.length : 0}`);

    if (!rows || rows.length === 0) {
      return [];
    }

    return rows.map((row: any, index: number) => {
      // Mapping logic tetap sama
      return {
        id: index + 1,
        nama: row[0] || "",
        pageLink: row[1] || "",
        barang: row[2] || "",
        email: row[3] || "",
        akunTiktok: row[4] || "",
        hargaIdr: parseInt(row[5]) || 0,
        hargaUsd: row[6] ? parseInt(row[6]) : undefined,
        status: row[7] || "Pending",
        rating: parseFloat(row[8]) || 0,
        sales: parseInt(row[9]) || 0,
        note: row[10] || "",
        picture: row[11] || "",
        isBookmarked: false,
      };
    });
  } catch (error) {
    console.error("Error fetching suppliers from Google Sheets:", error);
    throw error; // Biarkan API menangkap error ini agar bisa ditampilkan di UI
  }
}
