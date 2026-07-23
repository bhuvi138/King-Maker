const SHEET_ID = "1RHe8B7rClRvd1o7TkQ-zdahauMll86GX2Jqx2rE3DyE";
const SHEET_NAME = "TECH QUIZ2K26"; // Change if your sheet has a different name

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);

    if (!sheet) {
      throw new Error("Sheet not found");
    }

    const data = JSON.parse(e.postData.contents);

    sheet.appendRow([
      new Date(),
      data.name || "",
      data.college || "",
      data.score || "",
      data.percentage || "",
      data.time || ""
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({
        success: true
      })
    ).setMimeType(ContentService.MimeType.JSON);

  } catch(err) {

    return ContentService.createTextOutput(
      JSON.stringify({
        success: false,
        error: err.toString()
      })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);

  const data = sheet.getRange(2, 1, sheet.getLastRow() - 1, 6).getValues();

  const result = data.map(r => ({
    date: r[0],
    name: r[1],
    college: r[2],
    score: r[3],
    percentage: r[4],
    time: r[5]
  }));

  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
