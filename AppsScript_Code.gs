const SHEET_ID = "1RHe8B7rClRvd1o7TkQ-zdahauMll86GX2Jqx2rE3DyE";
const SHEET_NAME = "Sheet1"; // Change if your sheet has a different name

function doPost(e) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);

  const data = JSON.parse(e.postData.contents);

  sheet.appendRow([
    new Date(),
    data.name,
    data.college,
    data.score,
    data.percentage,
    data.time
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({
      status: "success"
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);

  const values = sheet.getDataRange().getValues();

  const headers = values.shift();

  const result = values.map(row => ({
    date: row[0],
    name: row[1],
    college: row[2],
    score: row[3],
    percentage: row[4],
    time: row[5]
  }));

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
