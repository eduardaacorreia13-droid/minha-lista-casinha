import { useEffect, useMemo, useState } from 'react'

const ROOMS = ['Sala', 'Quarto', 'Cozinha', 'Lavanderia']

const DEFAULT_ITEMS = [
  { id: '1', name: 'Sofá', price: 2000, bought: false, image: '', room: 'Sala' },
  { id: '2', name: 'TV', price: 2200, bought: false, image: '', room: 'Sala' },
  { id: '3', name: 'Cama de casal', price: 1500, bought: false, image: '', room: 'Quarto' },
  { id: '4', name: 'Guarda-roupa', price: 2000, bought: false, image: '', room: 'Quarto' },
  { id: '5', name: 'Geladeira', price: 3000, bought: false, image: '', room: 'Cozinha' },
  { id: '6', name: 'Fogão', price: 1800, bought: false, image: '', room: 'Cozinha' },
  { id: '7', name: 'Mesa de jantar', price: 1200, bought: false, image: '', room: 'Cozinha' },
  { id: '8', name: 'Máquina de lavar', price: 2500, bought: false, image: '', room: 'Lavanderia' },
]

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export default function Home() {
  const [items, setItems] = useState(DEFAULT_ITEMS)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [room, setRoom] = useState('Sala')
  const [imageUrl, setImageUrl] = useState('')
  const [fileImage, setFileImage] = useState(null)
  const [search, setSearch] = useState('')

  // Load from localStorage
  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('minha-lista-items') : null
    if (saved) {
      try { setItems(JSON.parse(saved)) } catch(e) {}
    }
  }, [])

  // Save to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('minha-lista-items', JSON.stringify(items))
    }
  }, [items])

  const totals = useMemo(() => {
    const planned = items.reduce((acc, it) => acc + (Number(it.price) || 0), 0)
    const spent = items.filter(i => i.bought).reduce((acc, it) => acc + (Number(it.price) || 0), 0)
    return { planned, spent, remaining: planned - spent }
  }, [items])

  function uid() {
    return Math.random().toString(36).slice(2, 10)
  }

  function resetForm() {
    setName(''); setPrice(''); setRoom('Sala'); setImageUrl(''); setFileImage(null)
  }

  function onFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return setFileImage(null)
    const reader = new FileReader()
    reader.onload = () => setFileImage(reader.result)
    reader.readAsDataURL(file)
  }

  function addItem() {
    if (!name) return
    const priceNum = Number(price) || 0
    const newItem = { id: uid(), name, price: priceNum, bought: false, image: fileImage || imageUrl || '', room }
    setItems(prev => [...prev, newItem])
    resetForm()
  }

  function toggleBought(id) {
    setItems(prev => prev.map(it => it.id === id ? { ...it, bought: !it.bought } : it))
  }

  function removeItem(id) {
    setItems(prev => prev.filter(it => it.id !== id))
  }

  const filteredBySearch = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return items
    return items.filter(i => i.name.toLowerCase().includes(q))
  }, [items, search])

  return (
    <div className="container">
      <div className="kicker">🏡 Casa nova</div>
      <div className="title">Lista interativa de itens</div>
      <div className="subtitle">Marque o que já comprou, adicione fotos e valores. Tudo salvo no seu navegador.</div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="row">
          <input className="input" placeholder="Nome do item" value={name} onChange={e => setName(e.target.value)} />
          <input className="input" placeholder="Valor (R$)" type="number" value={price} onChange={e => setPrice(e.target.value)} />
        </div>
        <div className="row" style={{ marginTop: 8 }}>
          <select className="input" value={room} onChange={e => setRoom(e.target.value)}>
            {ROOMS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <input className="input" placeholder="URL da imagem (opcional)" value={imageUrl} onChange={e => setImageUrl(e.target.value)} />
        </div>
        <div className="row" style={{ marginTop: 8 }}>
          <input className="input" type="file" accept="image/*" onChange={onFileChange} />
          <button className="btn" onClick={addItem}>Adicionar</button>
        </div>
      </div>

      <div className="row" style={{ marginTop: 12 }}>
        <input className="input search" placeholder="Pesquisar item..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="row" style={{ marginTop: 12 }}>
        <div className="card stat" style={{ flex: 1 }}>
          <span className="label">Total planejado</span>
          <span className="value">{BRL.format(totals.planned)}</span>
        </div>
        <div className="card stat" style={{ flex: 1 }}>
          <span className="label">Total gasto</span>
          <span className="value">{BRL.format(totals.spent)}</span>
        </div>
        <div className="card stat" style={{ flex: 1 }}>
          <span className="label">Faltante</span>
          <span className="value">{BRL.format(totals.remaining)}</span>
        </div>
      </div>

      {ROOMS.map(roomName => {
        const roomItems = filteredBySearch.filter(i => i.room === roomName)
        if (!roomItems.length) return null
        return (
          <div key={roomName} style={{ marginTop: 18 }}>
            <div className="sectionTitle">{roomName} <span className="badge">{roomItems.length}</span></div>
            <div className="grid">
              {roomItems.map(it => (
                <div key={it.id} className="card">
                  <div className="item">
                    <input className="checkbox" type="checkbox" checked={it.bought} onChange={() => toggleBought(it.id)} />
                    {it.image ? <img src={it.image} alt={it.name} /> : <div style={{width:64,height:64,borderRadius:10,border:'1px dashed #394A5E',display:'grid',placeItems:'center',color:'#9fb4ca'}}>Sem foto</div>}
                    <div style={{ display: 'grid' }}>
                      <div style={{ fontWeight: 700, textDecoration: it.bought ? 'line-through' : 'none', color: it.bought ? '#9fb4ca' : '#e8edf2' }}>{it.name}</div>
                      <div className="subtitle">{BRL.format(Number(it.price) || 0)}</div>
                    </div>
                  </div>
                  <div className="row" style={{ marginTop: 10 }}>
                    <button className="btn delete" onClick={() => removeItem(it.id)}>Excluir</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}

      <footer>Feito com ❤️ • <small className="mono">Funciona offline no seu navegador</small></footer>
    </div>
  )
}
