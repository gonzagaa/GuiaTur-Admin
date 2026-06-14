import * as React from 'react'
import { Pencil, Trash2, Plus, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table'
import { useToast } from '@/components/ui/toast'
import {
  createDocIn,
  deleteDocIn,
  listDocsOrdered,
  updateDocIn,
  type WithId,
} from '@/lib/firestore'
import { useCities } from '@/context/CitiesContext'
import { arrayToLines, linesToArray, slugify } from '@/lib/utils'

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'array'
  | 'citySelect'
  | 'select'
  | 'computedSlug'

export interface FieldConfig {
  name: string
  label: string
  type: FieldType
  placeholder?: string
  options?: { label: string; value: string }[]
  // For citySelect: also auto-populates these field names with city props.
  populates?: { city?: string; state?: string }
  // For computedSlug: which fields to derive from.
  slugFrom?: { cityName: string; state: string }
}

export interface CrudPageConfig<T extends Record<string, unknown>> {
  title: string
  collectionName: string
  fields: FieldConfig[]
  // Columns to display in the table. If omitted, infers from fields.
  columns?: { name: string; label: string }[]
  orderField?: string
  // Hook called after saving — e.g. to refresh dependent caches (cities list).
  onAfterSave?: () => void
  // Empty record factory (defaults for new entries).
  emptyRecord?: () => Partial<T>
}

type FormValues = Record<string, unknown>

function defaultFormValues(fields: FieldConfig[]): FormValues {
  const values: FormValues = {}
  for (const f of fields) {
    if (f.type === 'number') values[f.name] = 0
    else if (f.type === 'array') values[f.name] = ''
    else values[f.name] = ''
    if (f.populates?.city) values[f.populates.city] = ''
    if (f.populates?.state) values[f.populates.state] = ''
  }
  return values
}

function recordToForm(
  fields: FieldConfig[],
  record: Record<string, unknown>,
): FormValues {
  const values: FormValues = { ...record }
  for (const f of fields) {
    if (f.type === 'array') {
      values[f.name] = arrayToLines(record[f.name] as string[] | undefined)
    }
  }
  return values
}

function formToRecord(
  fields: FieldConfig[],
  values: FormValues,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...values }
  for (const f of fields) {
    if (f.type === 'array') {
      out[f.name] = linesToArray(String(values[f.name] ?? ''))
    } else if (f.type === 'number') {
      const n = Number(values[f.name])
      out[f.name] = Number.isFinite(n) ? n : 0
    } else if (f.type === 'computedSlug' && f.slugFrom) {
      const cityName = String(values[f.slugFrom.cityName] ?? '')
      const state = String(values[f.slugFrom.state] ?? '')
      out[f.name] = slugify(cityName, state)
    }
  }
  return out
}

export function CrudPage<T extends Record<string, unknown>>({
  config,
}: {
  config: CrudPageConfig<T>
}) {
  const { toast } = useToast()
  const { cities } = useCities()
  const [items, setItems] = React.useState<WithId<T>[]>([])
  const [loading, setLoading] = React.useState(true)
  const [open, setOpen] = React.useState(false)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [values, setValues] = React.useState<FormValues>(() =>
    defaultFormValues(config.fields),
  )
  const [saving, setSaving] = React.useState(false)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const list = await listDocsOrdered<T>(
        config.collectionName,
        config.orderField,
      )
      setItems(list)
    } catch (err) {
      toast(
        `Erro ao carregar ${config.title}: ${(err as Error).message}`,
        'error',
      )
    } finally {
      setLoading(false)
    }
  }, [config.collectionName, config.orderField, config.title, toast])

  React.useEffect(() => {
    load()
  }, [load])

  const openCreate = () => {
    setEditingId(null)
    setValues(defaultFormValues(config.fields))
    setOpen(true)
  }

  const openEdit = (record: WithId<T>) => {
    setEditingId(record.id)
    setValues(recordToForm(config.fields, record))
    setOpen(true)
  }

  const onDelete = async (record: WithId<T>) => {
    if (!confirm(`Excluir este registro?`)) return
    try {
      await deleteDocIn(config.collectionName, record.id)
      toast('Registro excluído', 'success')
      load()
      config.onAfterSave?.()
    } catch (err) {
      toast(`Erro: ${(err as Error).message}`, 'error')
    }
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = formToRecord(config.fields, values)
      // Drop id field if it leaked in
      delete (payload as Record<string, unknown>).id
      if (editingId) {
        await updateDocIn(config.collectionName, editingId, payload)
        toast('Registro atualizado', 'success')
      } else {
        await createDocIn(config.collectionName, payload)
        toast('Registro criado', 'success')
      }
      setOpen(false)
      load()
      config.onAfterSave?.()
    } catch (err) {
      toast(`Erro: ${(err as Error).message}`, 'error')
    } finally {
      setSaving(false)
    }
  }

  const onChange = (field: FieldConfig, raw: string) => {
    setValues((prev) => {
      const next = { ...prev, [field.name]: raw }
      // citySelect: auto-fill city and state from selected city doc
      if (field.type === 'citySelect') {
        const c = cities.find((x) => x.cityId === raw)
        if (c) {
          if (field.populates?.city) next[field.populates.city] = c.cityName
          if (field.populates?.state) next[field.populates.state] = c.state
        }
      }
      return next
    })
  }

  const columns =
    config.columns ??
    config.fields
      .filter((f) => f.type !== 'computedSlug')
      .slice(0, 4)
      .map((f) => ({ name: f.name, label: f.label }))

  const renderField = (f: FieldConfig) => {
    const val = values[f.name] ?? ''

    if (f.type === 'textarea') {
      return (
        <Textarea
          value={String(val)}
          onChange={(e) => onChange(f, e.target.value)}
          placeholder={f.placeholder}
        />
      )
    }
    if (f.type === 'array') {
      return (
        <Textarea
          value={String(val)}
          onChange={(e) => onChange(f, e.target.value)}
          placeholder={f.placeholder ?? 'Um item por linha'}
          rows={5}
        />
      )
    }
    if (f.type === 'number') {
      return (
        <Input
          type="number"
          value={String(val)}
          onChange={(e) => onChange(f, e.target.value)}
        />
      )
    }
    if (f.type === 'citySelect') {
      return (
        <Select
          value={String(val)}
          onChange={(e) => onChange(f, e.target.value)}
        >
          <option value="">Selecione uma cidade...</option>
          {cities.map((c) => (
            <option key={c.cityId} value={c.cityId}>
              {c.cityName} / {c.state} ({c.cityId})
            </option>
          ))}
        </Select>
      )
    }
    if (f.type === 'select') {
      return (
        <Select
          value={String(val)}
          onChange={(e) => onChange(f, e.target.value)}
        >
          <option value="">Selecione...</option>
          {(f.options ?? []).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      )
    }
    if (f.type === 'computedSlug' && f.slugFrom) {
      const preview = slugify(
        String(values[f.slugFrom.cityName] ?? ''),
        String(values[f.slugFrom.state] ?? ''),
      )
      return (
        <Input
          value={preview}
          disabled
          placeholder="(gerado automaticamente)"
        />
      )
    }
    return (
      <Input
        value={String(val)}
        onChange={(e) => onChange(f, e.target.value)}
        placeholder={f.placeholder}
      />
    )
  }

  const formatCell = (value: unknown): string => {
    if (value == null) return ''
    if (Array.isArray(value)) return value.join(', ')
    return String(value)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{config.title}</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw className="h-3.5 w-3.5" />
            Atualizar
          </Button>
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" />
            Adicionar
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="text-muted text-sm">Carregando...</div>
      ) : items.length === 0 ? (
        <div className="rounded-md border border-border bg-surface p-6 text-center text-muted text-sm">
          Nenhum registro encontrado.
        </div>
      ) : (
        <Table>
          <THead>
            <TR>
              {columns.map((c) => (
                <TH key={c.name}>{c.label}</TH>
              ))}
              <TH className="w-32 text-right">Ações</TH>
            </TR>
          </THead>
          <TBody>
            {items.map((it) => (
              <TR key={it.id}>
                {columns.map((c) => (
                  <TD key={c.name}>
                    {formatCell((it as Record<string, unknown>)[c.name])}
                  </TD>
                ))}
                <TD className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEdit(it)}
                      aria-label="Editar"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(it)}
                      aria-label="Excluir"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-danger" />
                    </Button>
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Editar registro' : 'Novo registro'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-3">
            {config.fields.map((f) => (
              <div key={f.name} className="space-y-1">
                <Label htmlFor={f.name}>{f.label}</Label>
                {renderField(f)}
              </div>
            ))}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Salvando...' : 'Salvar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
