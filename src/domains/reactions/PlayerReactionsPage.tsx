import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Alert, Box, Button, Chip, CircularProgress, Drawer, Snackbar, Stack, Typography } from '@mui/material'
import LockIcon from '@mui/icons-material/Lock'


import type { PlayerReactionItem, PlayerReactionsResponse } from './reactionTypes'
import { useSnackbar } from 'hooks/useSnackbar'
import { useAuth } from 'hooks/useAuth'
import BackButton from 'components/buttons/BackButton'
import { useNavigate } from 'react-router-dom'

const AUTO_SAVE_DELAY_MS = 600

export default function PlayerReactionsPage() {
    const Auth = useAuth()
    const snackbar = useSnackbar()
    const navigate = useNavigate()
    const { mutate: saveSelectionRequest, isLoading: isSaving } = useMutation({
        mutationFn: Auth?.serverCall,
    } as any)

    const { data, status, refetch } = useQuery<any, any, PlayerReactionsResponse>({
        queryKey: [`reactions`],
        queryFn: Auth?.getRequest,
        select: (res: any) => res?.data ?? res,
    } as any)

    const [selection, setSelection] = useState<string[]>([])
    const [categoryFilter, setCategoryFilter] = useState<string>('all')
    const [lockedPreview, setLockedPreview] = useState<PlayerReactionItem | null>(null)
    const [hintMessage, setHintMessage] = useState<string | null>(null)
    const [justSaved, setJustSaved] = useState(false)
    const hasLoadedSelection = useRef(false)
    const saveTimerRef = useRef<number>()

    // فقط بار اول از سرور می‌خوانیم؛ بعدش state محلی منبع حقیقت UI است
    useEffect(() => {
        if (data && !hasLoadedSelection.current) {
            setSelection(data.selection)
            hasLoadedSelection.current = true
        }
    }, [data])

    useEffect(() => () => window.clearTimeout(saveTimerRef.current), [])

    if (status === 'loading') return <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress /></Box>
    if (status === 'error' || !data) return <Alert severity="error" sx={{ m: 2 }}>بارگذاری واکنش‌ها ناموفق بود</Alert>

    const catalogById = new Map(data.catalog.map((catalogItem) => [catalogItem.id, catalogItem]))
    const visibleItems = data.catalog.filter((catalogItem) => categoryFilter === 'all' || catalogItem.category === categoryFilter)

    function saveNow(nextSelection: string[]) {
        setJustSaved(false)
        saveSelectionRequest(
            { entity: 'reactions', method: 'put', data: { selection: nextSelection } } as any,
            {
                onSuccess: () => setJustSaved(true),
                onError: () => {
                    snackbar('ذخیره‌ی واکنش‌ها ناموفق بود', 'error')
                    // انتخاب را به همان چیزی که واقعاً روی سرور است برگردان
                    refetch().then((refetchResult) => setSelection(refetchResult.data?.selection ?? []))
                },
            },
        )
    }

    function applySelection(nextSelection: string[]) {
        setSelection(nextSelection)
        window.clearTimeout(saveTimerRef.current)
        saveTimerRef.current = window.setTimeout(() => saveNow(nextSelection), AUTO_SAVE_DELAY_MS)
    }

    function handleTileClick(tileItem: PlayerReactionItem) {
        if (!tileItem.owned) { setLockedPreview(tileItem); return }
        if (selection.includes(tileItem.id)) {
            applySelection(selection.filter((selectedId) => selectedId !== tileItem.id))
            return
        }
        if (selection.length >= data!.max) { setHintMessage('ابتدا یکی از واکنش‌های انتخاب‌شده را بردار'); return }
        applySelection([...selection, tileItem.id])
    }

    const emptySlotCount = Math.max(0, data.max - selection.length)

    return (
        <Box sx={{ p: 2, maxWidth: 520, mx: 'auto' }}>
            <Stack direction="row" justifyContent="space-between" textAlign={"center"} alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="h6">واکنش‌های من</Typography>
                <Typography variant="body2" color="text.secondary" aria-live="polite">
                    {selection.length} از {data.max}
                    {isSaving ? ' · در حال ذخیره…' : justSaved ? ' · ذخیره شد ✓' : ''}
                    <BackButton onBack={() => navigate("/welcome")} />
                </Typography>
            </Stack>

            {/* نوار مجهز: شش جایگاه ثابت */}
            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                {selection.map((selectedId) => {
                    const selectedItem = catalogById.get(selectedId)
                    return selectedItem ? (
                        <Button
                            key={selectedId}
                            onClick={() => applySelection(selection.filter((otherId) => otherId !== selectedId))}
                            aria-label={`برداشتن ${selectedItem.label}`}
                            sx={{ minWidth: 0, width: 48, height: 48, fontSize: 24, border: 1, borderColor: 'primary.main', borderRadius: 2 }}
                        >
                            {selectedItem.glyph}
                        </Button>
                    ) : null
                })}
                {Array.from({ length: emptySlotCount }).map((_unusedItem, slotIndex) => (
                    <Box key={`empty-${slotIndex}`} sx={{ width: 48, height: 48, border: 1, borderStyle: 'dashed', borderColor: 'divider', borderRadius: 2 }} />
                ))}
            </Stack>

            <Stack direction="row" spacing={1} sx={{ mb: 2, overflowX: 'auto' }}>
                <Chip label="همه" color={categoryFilter === 'all' ? 'primary' : 'default'} onClick={() => setCategoryFilter('all')} />
                {Object.entries(data.categories).map(([categoryKey, categoryLabel]) => (
                    <Chip
                        key={categoryKey}
                        label={categoryLabel}
                        color={categoryFilter === categoryKey ? 'primary' : 'default'}
                        onClick={() => setCategoryFilter(categoryKey)}
                    />
                ))}
            </Stack>

            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.5 }}>
                {visibleItems.map((tileItem) => {
                    const isSelected = selection.includes(tileItem.id)
                    const isFull = selection.length >= data.max && !isSelected && tileItem.owned
                    return (
                        <Button
                            key={tileItem.id}
                            onClick={() => handleTileClick(tileItem)}
                            aria-pressed={isSelected}
                            sx={{
                                flexDirection: 'column', minHeight: 88, border: 2, borderRadius: 3, position: 'relative',
                                borderColor: isSelected ? 'primary.main' : 'divider', opacity: isFull ? 0.45 : 1,
                            }}
                        >
                            <Typography sx={{ fontSize: 30, lineHeight: 1.2 }}>{tileItem.glyph}</Typography>
                            <Typography variant="caption">{tileItem.label}</Typography>
                            {!tileItem.owned && (
                                <Chip
                                    size="small"
                                    icon={<LockIcon fontSize="small" />}
                                    label={<span dir="ltr">{tileItem.price} {data.currency.glyph}</span>}
                                    sx={{ position: 'absolute', top: 4, insetInlineEnd: 4 }}
                                />
                            )}
                        </Button>
                    )
                })}
            </Box>

            {/* برگه‌ی پیش‌نمایش برای واکنش قفل‌شده */}
            <Drawer anchor="bottom" open={!!lockedPreview} onClose={() => setLockedPreview(null)}>
                {lockedPreview && (
                    <Box sx={{ p: 3, textAlign: 'center' }}>
                        <Typography sx={{ fontSize: 56 }}>{lockedPreview.glyph}</Typography>
                        <Typography variant="h6">{lockedPreview.label}</Typography>
                        <Stack spacing={0.5} sx={{ my: 2 }}>
                            {lockedPreview.comments.slice(0, 3).map((commentItem) => (
                                <Typography key={commentItem} variant="body2" color="text.secondary">«{commentItem}»</Typography>
                            ))}
                        </Stack>
                        <Button variant="contained" disabled fullWidth>
                            به‌زودی · <span dir="ltr">&nbsp;{lockedPreview.price} {data.currency.glyph} {data.currency.name}</span>
                        </Button>
                    </Box>
                )}
            </Drawer>

            <Snackbar open={!!hintMessage} autoHideDuration={2500} onClose={() => setHintMessage(null)} message={hintMessage ?? ''} />
        </Box>
    )
}