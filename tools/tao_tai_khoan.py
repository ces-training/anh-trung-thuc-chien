#!/usr/bin/env python3
"""Tạo link tài khoản học viên cho web Anh – Trung Thực Chiến.

Link chứa sẵn: mã học viên, tên, Zalo, lộ trình giáo viên xếp, gói, hạn.
Học viên mở link bằng Chrome/Safari là vào thẳng lộ trình, gói đã mở, form điền sẵn.
KHÔNG lưu danh sách học viên vào repo (repo công khai): công cụ chỉ in link ra màn hình.

Ví dụ:
  python3 tools/tao_tai_khoan.py --ten "Nguyễn Văn A" --zalo 0900000000 --trung zh-a --anh en-b
  python3 tools/tao_tai_khoan.py --ten "Minh" --anh en-c --goi "Thành viên 16 tuần" --den 2027-04-01

Mã lộ trình:
  Trung: zh-a Mới bắt đầu (HSK0–1) · zh-b Giao tiếp công việc (HSK2–3) · zh-c Nâng cao (HSK4+)
  Anh:   en-a Nền tảng (A1) · en-b Giao tiếp công sở (A2) · en-c Công việc và chứng chỉ (B1) · en-d Nâng cao (B2+)
"""
import argparse, base64, datetime, json, secrets, string, sys

BASE = "https://ces-training.github.io/anh-trung-thuc-chien/tuan-1/"
SALT = "ces-atc-tk1"          # phải khớp ACCT_SALT trong tools/build/page-template.html
ZH = {"zh-a": "Mới bắt đầu (HSK0–1)", "zh-b": "Giao tiếp công việc (HSK2–3)", "zh-c": "Nâng cao (HSK4+)"}
EN = {"en-a": "Nền tảng (A1)", "en-b": "Giao tiếp công sở (A2)", "en-c": "Công việc và chứng chỉ (B1)", "en-d": "Nâng cao (B2+)"}


def fnv36(s):
    h = 2166136261
    for c in s:
        h ^= ord(c); h = (h * 16777619) & 0xFFFFFFFF
    d = "0123456789abcdefghijklmnopqrstuvwxyz"; out = ""
    while True:
        h, r = divmod(h, 36); out = d[r] + out
        if not h: return out


def make_link(data, base=BASE):
    payload = base64.urlsafe_b64encode(json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode()).decode().rstrip("=")
    return f"{base}#tk={payload}.{fnv36(SALT + payload)}"


def main():
    ap = argparse.ArgumentParser(description="Tạo link tài khoản học viên")
    ap.add_argument("--ten", required=True, help="họ tên học viên")
    ap.add_argument("--zalo", default="", help="số Zalo hoặc điện thoại")
    ap.add_argument("--trung", choices=sorted(ZH), help="lộ trình tiếng Trung GV xếp")
    ap.add_argument("--anh", choices=sorted(EN), help="lộ trình tiếng Anh GV xếp")
    ap.add_argument("--goi", default="Học viên CES", help="tên gói")
    ap.add_argument("--den", default="", help="hạn gói YYYY-MM-DD; bỏ trống = không giới hạn")
    ap.add_argument("--gioi", choices=["f", "m"], help="f = nữ (người hướng dẫn Khang), m = nam (người hướng dẫn Vy); bỏ trống = Khang")
    ap.add_argument("--ma", default="", help="mã học viên có sẵn; bỏ trống = tự tạo")
    ap.add_argument("--base", default=BASE, help="địa chỉ trang học (mặc định: trang thật)")
    a = ap.parse_args()
    if not (a.trung or a.anh): sys.exit("Cần ít nhất một lộ trình: --trung hoặc --anh")
    if a.den: datetime.date.fromisoformat(a.den)
    ma = a.ma or "CES-" + "".join(secrets.choice(string.ascii_uppercase.replace("O", "").replace("I", "") + "23456789") for _ in range(5))
    t = {}
    if a.trung: t["zh"] = a.trung
    if a.anh: t["en"] = a.anh
    data = {"v": 1, "id": ma, "n": a.ten.strip(), "t": t, "p": a.goi}
    if a.zalo: data["z"] = a.zalo.strip()
    if a.den: data["u"] = a.den
    if a.gioi: data["g"] = a.gioi
    print(f"Mã học viên: {ma}")
    print(f"Học viên:    {data['n']}" + (f" · Zalo {data['z']}" if a.zalo else ""))
    if a.trung: print(f"Trung:       {ZH[a.trung]}")
    if a.anh: print(f"Anh:         {EN[a.anh]}")
    print(f"Gói:         {a.goi} · " + (f"đến {a.den}" if a.den else "không giới hạn"))
    print("Link:"); print(make_link(data, a.base))


if __name__ == "__main__":
    main()
