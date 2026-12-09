import { memo } from 'react'
import { Handle, Position } from '@xyflow/react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getAvatarGradient, getInitials } from '../utils/avatar'

function MemberNode({ data }) {
  const { member, docCount } = data
  const { member: me } = useAuth()
  const navigate = useNavigate()
  const gradient = getAvatarGradient(member.name)
  const initials = getInitials(member.name)
  const isSelf = member.id === me?.id
  const relationship = isSelf ? 'Self' : (member.relationship === 'Self' ? 'Family' : member.relationship)

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Open ${member.name}`}
      onClick={() => navigate(`/member/${member.id}`)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/member/${member.id}`) } }}
      className={`relative bg-surface-card rounded-2xl border px-4 py-3 cursor-pointer hover:shadow-lg hover:shadow-black/10 hover:border-primary-200 transition-all duration-200 w-52 group ${
        isSelf ? 'border-primary-400 ring-2 ring-primary-400/25' : 'border-stone-200/60'
      }`}
      title={member.name}
    >
      <Handle type="target" position={Position.Top} className="!bg-stone-300 !w-2 !h-2 !border-0" />
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-xs font-semibold shadow-sm shrink-0`}>
          {member.avatar_url
            ? <img src={member.avatar_url} className="w-9 h-9 rounded-lg object-cover" alt="" />
            : initials
          }
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-text-primary text-sm leading-tight break-words group-hover:text-primary-700 transition-colors">{member.name}</p>
          <p className="text-xs text-text-muted">{relationship}</p>
        </div>
      </div>
      {isSelf && (
        <span className="absolute -top-2 left-3 bg-primary-600 text-on-primary text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-md">You</span>
      )}
      {docCount > 0 && (
        <span className="absolute -top-1.5 -right-1.5 bg-primary-600 text-on-primary text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-sm">
          {docCount}
        </span>
      )}
      <Handle type="source" position={Position.Bottom} className="!bg-stone-300 !w-2 !h-2 !border-0" />
    </div>
  )
}

export default memo(MemberNode)
