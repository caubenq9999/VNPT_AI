import { useEffect, useRef, useState } from 'react'
import { Braces, Download, FileUp, ScanLine, TriangleAlert } from 'lucide-react'
import { Dialog, download } from './ui'
import { parseTender } from './tenderSchema'
import { sample, useTender, type Tender } from './TenderData'

export default function ImportTender({ close }: { close: () => void }) {
  const { replace } = useTender()
  const input = useRef<HTMLInputElement>(null)
  const sequence = useRef(0)
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => () => { sequence.current++ }, [])
  async function scan(file?: File) {
    const token = ++sequence.current
    setBusy(true)
    setError('')
    try {
      let data: Tender = sample
      if (file) {
        if (!/\.json$/i.test(file.name)) throw Error('Chọn một file có đuôi .json')
        if (file.size > 5 * 1024 * 1024) throw Error('File vượt giới hạn 5 MB')
        data = parseTender(await file.text())
      }
      await new Promise(resolve => setTimeout(resolve, 1500))
      if (sequence.current === token) {
        location.hash = 'overview'
        replace(data, file ? 'file' : 'sample')
        close()
      }
    } catch (e) {
      if (sequence.current === token) { setError((e as Error).message); setBusy(false) }
    }
  }
  return <Dialog title="Nhập gói thầu" close={close}>
    <p>Dùng JSON của gói thầu để cập nhật toàn bộ dashboard. Nhập thành công sẽ mở phiên rà soát mới.</p>
    <input ref={input} type="file" accept=".json,application/json" hidden onChange={e => {
      const file = e.target.files?.[0]
      e.target.value = ''
      if (file) void scan(file)
    }} />
    <button className={'dropTender ' + (drag ? 'over ' : '') + (busy ? 'scanning' : '')} disabled={busy}
      onDragOver={e => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
      onDrop={e => { e.preventDefault(); setDrag(false); if (!busy && e.dataTransfer.files[0]) void scan(e.dataTransfer.files[0]) }}
      onClick={() => input.current?.click()}>
      {busy ? <ScanLine/> : <FileUp/>}<strong>{busy ? 'Đang quét gói thầu…' : 'Kéo thả hoặc chọn file JSON'}</strong>
      <small>{busy ? 'Chuẩn bị ma trận hồ sơ và các phương án giá' : 'Tối đa 5 MB · xử lý trên thiết bị'}</small>
    </button>
    {error && <div role="alert" className="diagnostics">{error.split('\n').map(line => <span key={line}><TriangleAlert size={14}/>{line}</span>)}</div>}
    <div className="importActions">
      <button className="secondary" disabled={busy} onClick={() => download('BT-2026-018.json', JSON.stringify(sample,null,2), 'application/json')}><Download/>Tải JSON mẫu</button>
      <button className="primary" disabled={busy} onClick={() => void scan()}><Braces/>Dùng mẫu BT-2026-018</button>
    </div>
  </Dialog>
}
