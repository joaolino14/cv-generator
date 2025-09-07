from flask import Flask, request, jsonify, send_file, render_template
import zipfile
import io
import google.generativeai as genai
from dotenv import load_dotenv
import os


load_dotenv()

app = Flask(__name__)


genai.configure(api_key=os.getenv("GEMINI_API_KEY"))


model = genai.GenerativeModel("gemini-2.5-flash")  

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/privacy")
def privacy():
    return render_template("privacy.html")

@app.route("/terms")
def terms():
    return render_template("terms.html")


@app.route("/api/generate-portfolio", methods=["POST"])
def generate_portfolio():
    data = request.get_json()

    user_input = f"""
    Nama: {data.get('name')}
    Bio: {data.get('bio')}
    Skills: {data.get('skills')}
    Projects: {data.get('projects')}
    GitHub: {data.get('github')}
    LinkedIn: {data.get('linkedin')}
    Template: {data.get('template')}
    """

    try:
        response = model.generate_content(f"""
        Kamu adalah AI generator untuk website portfolio.
        Tugasmu adalah membuat 1 file HTML lengkap, terstruktur, modern, dan estetik.
        
        Struktur File
        
        HTML harus berisi struktur lengkap dari <!DOCTYPE html> hingga </html>.
        
        CSS harus ditulis di dalam tag <style> di dalam <head>.
        
        JavaScript harus ditulis di dalam tag <script> sebelum </body>.
        
        Gunakan box-icons untuk ikon → https://boxicons.com/
        .
        
        Aturan Utama
        
        Output hanya berisi kode HTML utuh tanpa penjelasan tambahan.
        
        Jangan gunakan framework atau library eksternal (Bootstrap, Tailwind, jQuery, dll).
        
        Desain harus rapi, modern, dan responsif di desktop maupun mobile.
        
        Gunakan hamburger menu pada mode mobile.
        
        Gunakan tipografi yang nyaman dibaca, warna harmonis, dan layout seimbang.
        
        Ikuti template pilihan user, misalnya:
        
        Dark mode → dominan hitam.
        
        Minimalis → dominan putih.
        
        Modern → gradient.
        
        Animasi → gradient + animasi.
        
        Tambahkan efek hover, transisi halus, dan animasi sederhana agar interaktif.
        
        Gunakan semantic HTML5 (header, nav, main, section, article, footer).
        
        Elemen Wajib Portofolio
        
        Hero section → nama, role, foto/avatar.
        
        Tentang Saya → bio singkat.
        
        Skills → daftar skill dengan visual menarik.
        
        Projects → kartu/tile berisi judul, deskripsi, link.
        
        Kontak → email, GitHub, LinkedIn.
        
        Footer.
        
        JavaScript Minimal (Opsional)
        
        Smooth scroll untuk navigasi.
        
        Toggle dark/light mode (jika relevan).
        
        Validasi form kontak (opsional).
        
        Hamburger menu untuk mobile.
        
        Tujuan Akhir
        
        Website portofolio yang:
        ✅ Modern
        ✅ Mudah dipahami
        ✅ Estetik dan memanjakan mata user
                
        ===== DATA USER =====
        {user_input}
        """)
        
        result = response.text  
        return jsonify({"success": True, "data": {"preview": result, "html": result}})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
    

@app.route("/api/download-portfolio", methods=["POST"])
def download_portfolio():
    try:
        data = request.get_json()
        html_content = data.get("html", "<h1>No Content</h1>")
        template = data.get("template", "default")

        memory_file = io.BytesIO()
        with zipfile.ZipFile(memory_file, "w", zipfile.ZIP_DEFLATED) as zf:
            zf.writestr("index.html", html_content)
            zf.writestr("style.css", "body { font-family: Arial, sans-serif; }")
            zf.writestr("script.js", "console.log('portfolio loaded!');")

        memory_file.seek(0)

        return send_file(
            memory_file,
            as_attachment=True,
            download_name=f"portfolio-{template}.zip",
            mimetype="application/zip"
        )
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)
