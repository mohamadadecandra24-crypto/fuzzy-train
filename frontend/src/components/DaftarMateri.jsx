function DaftarMateri({ materi }) {
  if (!materi || materi.length === 0) {
    return <p>Belum ada materi yang tersimpan.</p>;
  }

  return (
    <div>
      {materi.map((item, index) => (
        <div
          key={item.id ?? index}
          style={{
            border: "1px solid #ccc",
            borderRadius: "8px",
            padding: "12px 16px",
            marginBottom: "12px",
          }}
        >
          <h3>{item.judul}</h3>
          <p>Mata Kuliah: {item.mataKuliah || item.mata_kuliah}</p>
          <p>Pertemuan {item.pertemuan}</p>
        </div>
      ))}
    </div>
  );
}

export default DaftarMateri;