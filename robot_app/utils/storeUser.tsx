import RNFS from "react-native-fs";
import XLSX from "xlsx";

export const storeUserLogin = async (email: string, role: string) => {
  try {
    const filePath = RNFS.DocumentDirectoryPath + "/login_records.xlsx";
    let workbook;
    let worksheet;

    const fileExists = await RNFS.exists(filePath);

    if (fileExists) {
      const fileContent = await RNFS.readFile(filePath, "base64");
      const wb = XLSX.read(fileContent, { type: "base64" });
      worksheet = wb.Sheets["Logins"];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);
      jsonData.push({ Email: email, Role: role, Time: new Date().toLocaleString() });
      worksheet = XLSX.utils.json_to_sheet(jsonData);
      wb.Sheets["Logins"] = worksheet;
      const updatedFile = XLSX.write(wb, { type: "base64", bookType: "xlsx" });
      await RNFS.writeFile(filePath, updatedFile, "base64");
    } else {
      const data = [{ Email: email, Role: role, Time: new Date().toLocaleString() }];
      worksheet = XLSX.utils.json_to_sheet(data);
      workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Logins");
      const newFile = XLSX.write(workbook, { type: "base64", bookType: "xlsx" });
      await RNFS.writeFile(filePath, newFile, "base64");
    }

    console.log("✅ User login stored in Excel");
  } catch (error) {
    console.log("❌ Failed to store login data:", error);
  }
};