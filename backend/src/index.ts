import app from "./app";

// サーバー起動だけを担う（アプリ本体は app.ts）。
const PORT = Number(process.env.PORT ?? 3000);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
