import { useThumbnail } from '../../hooks/useThumbnail'
import { getCachedSignedUrl } from '../../lib/signedUrlCache'
import { formatDate } from '../../utils/format'
import { DocIcon, PencilIcon, TrashIcon } from './icons'

/** A tappable file tile inside an ID: big enough to recognise front vs back. */
export default function FileThumb({ doc, onOpen, onEdit, onDelete }) {
  const { thumbUrl, isImage, handleImageError } = useThumbnail(doc, getCachedSignedUrl)
  const isPdf = doc.file_type === 'application/pdf'

  return (
    <div className="rounded-xl border border-stone-200/60 overflow-hidden bg-surface-card">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View ${doc.label}`}
        className="block w-full aspect-[4/3] bg-gradient-to-br from-stone-50 to-stone-100 relative"
      >
        {isImage && thumbUrl ? (
          <img src={thumbUrl} alt="" loading="lazy" onError={handleImageError} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-text-muted">
            <DocIcon className="w-8 h-8" />
            <span className="text-[11px] font-bold tracking-wider">{isPdf ? 'PDF' : 'FILE'}</span>
          </span>
        )}
      </button>
      <div className="px-2.5 pt-1.5">
        <p className="text-xs font-medium text-text-primary leading-tight line-clamp-2 break-words" title={doc.label}>{doc.label}</p>
        <p className="text-[11px] text-text-muted whitespace-nowrap">{formatDate(doc.created_at)}</p>
      </div>
      {(onEdit || onDelete) && (
        <div className="flex items-center justify-end gap-1 px-1 pb-1">
          {onEdit && (
            <button type="button" onClick={() => onEdit(doc)} aria-label={`Edit ${doc.label}`} className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-text-muted hover:text-primary-600 hover:bg-primary-50">
              <PencilIcon className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button type="button" onClick={() => onDelete(doc)} aria-label={`Delete ${doc.label}`} className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-text-muted hover:text-red-600 hover:bg-red-50">
              <TrashIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
