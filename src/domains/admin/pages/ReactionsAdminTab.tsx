import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
    Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel,
    InputAdornment, MenuItem, Stack, Switch, TextField, Typography,
} from '@mui/material'
import { useSnackbar } from 'hooks/useSnackbar'
import { useAuth } from 'hooks/useAuth'
import { AdminReactionItem, AdminReactionsResponse, PremiumCurrency, ReactionFormValues } from 'domains/reactions/reactionTypes'

const MAX_COMMENTS = 12
const MAX_COMMENT_LENGTH = 60

const EMPTY_FORM: ReactionFormValues = {
    id: '', glyph: '', label: '', category: 'tease', comments: [], price: '0', mature: false, active: true, sort: '0',
}

const toFormValues = (reactionItem: AdminReactionItem): ReactionFormValues => ({
    id: reactionItem.id, glyph: reactionItem.glyph, label: reactionItem.label, category: reactionItem.category,
    comments: reactionItem.comments, price: String(reactionItem.price), mature: reactionItem.mature,
    active: reactionItem.active, sort: String(reactionItem.sort),
})

// فرم → بدنه‌ی درخواست (عددها واقعاً عدد می‌شوند)
const toRequestBody = (formValues: ReactionFormValues) => ({
    id: formValues.id,
    glyph: formValues.glyph,
    label: formValues.label,
    category: formValues.category,
    comments: formValues.comments,
    price: Number(formValues.price || 0),
    mature: formValues.mature,
    active: formValues.active,
    sort: Number(formValues.sort || 0),
})

// پیام خطای سرور (فیلد error در JSON)؛ اگر ساختار خطای serverCall فرق دارد فقط همین تابع را عوض کن
const serverMessage = (error: any, fallbackMessage: string) => error?.response?.data?.error ?? fallbackMessage

export default function ReactionsAdminTab() {
    const Auth = useAuth()
    const snackbar = useSnackbar()
    const { mutate } = useMutation({ mutationFn: Auth?.serverCall } as any)

    const { data, status, refetch } = useQuery<any, any, AdminReactionsResponse>({
        queryKey: [`admin/reactions`],
        queryFn: Auth?.getRequest,
        select: (res: any) => res?.data ?? res,
    } as any)

    const [searchText, setSearchText] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('all')
    const [editingReaction, setEditingReaction] = useState<AdminReactionItem | null>(null)  // null + dialogOpen = ساخت جدید
    const [dialogOpen, setDialogOpen] = useState(false)
    const [reactionToDelete, setReactionToDelete] = useState<AdminReactionItem | null>(null)

    if (status === 'loading') return <Typography sx={{ p: 2 }}>در حال بارگذاری…</Typography>
    if (status === 'error' || !data) return <Alert severity="error" sx={{ m: 2 }}>بارگذاری واکنش‌ها ناموفق بود</Alert>

    const visibleReactions = data.reactions.filter((reactionItem) =>
        (categoryFilter === 'all' || reactionItem.category === categoryFilter)
        && (`${reactionItem.label} ${reactionItem.id}`).includes(searchText.trim()))
    const paidCount = data.reactions.filter((reactionItem) => reactionItem.price > 0).length

    function openCreateDialog() { setEditingReaction(null); setDialogOpen(true) }
    function openEditDialog(reactionItem: AdminReactionItem) { setEditingReaction(reactionItem); setDialogOpen(true) }

    function toggleActive(reactionItem: AdminReactionItem, isActive: boolean) {
        mutate(
            { entity: `admin/reactions/${reactionItem.id}`, method: 'patch', data: { active: isActive } } as any,
            {
                onSuccess: () => refetch(),
                onError: (error: any) => snackbar(serverMessage(error, 'خطا در انجام عملیات'), 'error'),
            },
        )
    }

    function seedDefaults() {
        mutate(
            { entity: 'admin/reactions/seed', method: 'post', data: {} } as any,
            {
                onSuccess: () => { snackbar('واکنش‌های پیش‌فرض ساخته شد', 'success'); refetch() },
                onError: () => snackbar('خطا در انجام عملیات', 'error'),
            },
        )
    }

    function confirmDelete() {
        if (!reactionToDelete) return
        mutate(
            { entity: `admin/reactions/${reactionToDelete.id}`, method: 'delete', data: {} } as any,
            {
                onSuccess: () => { snackbar('واکنش حذف شد', 'success'); refetch() },
                onError: (error: any) => snackbar(serverMessage(error, 'خطا در انجام عملیات'), 'error'),
            },
        )
        setReactionToDelete(null)
    }

    return (
        <Box sx={{ p: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">{data.reactions.length} واکنش · {paidCount} پولی</Typography>
                <Button variant="contained" onClick={openCreateDialog}>واکنش جدید</Button>
            </Stack>

            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                <TextField size="small" placeholder="جستجو" value={searchText} onChange={(changeEvent) => setSearchText(changeEvent.target.value)} sx={{ flex: 1 }} />
                <TextField select size="small" value={categoryFilter} onChange={(changeEvent) => setCategoryFilter(changeEvent.target.value)} sx={{ minWidth: 110 }}>
                    <MenuItem value="all">همه‌ی دسته‌ها</MenuItem>
                    {Object.entries(data.categories).map(([categoryKey, categoryLabel]) => (
                        <MenuItem key={categoryKey} value={categoryKey}>{categoryLabel}</MenuItem>
                    ))}
                </TextField>
            </Stack>

            {data.reactions.length === 0 && (
                <Alert severity="info" action={<Button onClick={seedDefaults}>ساخت واکنش‌های پیش‌فرض</Button>}>
                    هنوز واکنشی ندارید
                </Alert>
            )}

            <Stack spacing={1}>
                {visibleReactions.map((reactionItem) => (
                    <Stack
                        key={reactionItem.id} direction="row" alignItems="center" spacing={1.5}
                        sx={{ p: 1.5, border: 1, borderColor: 'divider', borderRadius: 2, opacity: reactionItem.active ? 1 : 0.5 }}
                    >
                        <Typography sx={{ fontSize: 32 }}>{reactionItem.glyph}</Typography>
                        <Box sx={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={() => openEditDialog(reactionItem)}>
                            <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap">
                                <Typography fontWeight={600}>{reactionItem.label}</Typography>
                                <Chip size="small" label={data.categories[reactionItem.category] ?? reactionItem.category} />
                                {reactionItem.mature && <Chip size="small" color="warning" label="تند" />}
                            </Stack>
                            <Typography variant="caption" color="text.secondary" noWrap component="div">
                                «{reactionItem.comments[0]}»{reactionItem.comments.length > 1 ? ` · +${reactionItem.comments.length - 1} جمله` : ''}
                                {reactionItem.ownerCount > 0 ? ` · ${reactionItem.ownerCount} مالک` : ''}
                            </Typography>
                        </Box>
                        <Typography variant="body2" dir="ltr">
                            {reactionItem.price === 0 ? 'رایگان' : `${reactionItem.price} ${data.currency.glyph}`}
                        </Typography>
                        <Switch
                            checked={reactionItem.active}
                            onChange={(changeEvent) => toggleActive(reactionItem, changeEvent.target.checked)}
                            inputProps={{ 'aria-label': `فعال بودن ${reactionItem.label}` }}
                        />
                        <Button size="small" color="error" onClick={() => setReactionToDelete(reactionItem)} disabled={reactionItem.ownerCount > 0}>
                            حذف
                        </Button>
                    </Stack>
                ))}
            </Stack>

            {/* key باعث می‌شود با هر باز شدن، فرم از نو و تمیز ساخته شود */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm" key={editingReaction?.id ?? 'new'}>
                <ReactionFormBody
                    editingReaction={editingReaction}
                    categories={data.categories}
                    currency={data.currency}
                    onClose={() => setDialogOpen(false)}
                    onSaved={() => refetch()}
                />
            </Dialog>

            <Dialog open={!!reactionToDelete} onClose={() => setReactionToDelete(null)}>
                <DialogTitle>حذف «{reactionToDelete?.label}»؟</DialogTitle>
                <DialogContent>این کار برگشت‌پذیر نیست. اگر مطمئن نیستی، به‌جای حذف آن را غیرفعال کن.</DialogContent>
                <DialogActions>
                    <Button onClick={() => setReactionToDelete(null)}>انصراف</Button>
                    <Button color="error" onClick={confirmDelete}>حذف</Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}

interface ReactionFormBodyProps {
    editingReaction: AdminReactionItem | null
    categories: Record<string, string>
    currency: PremiumCurrency
    onClose: () => void
    onSaved: () => void
}

function ReactionFormBody({ editingReaction, categories, currency, onClose, onSaved }: ReactionFormBodyProps) {
    const Auth = useAuth()
    const snackbar = useSnackbar()
    const { mutate, isLoading: isSubmitting } = useMutation({ mutationFn: Auth?.serverCall } as any)

    const [formValues, setFormValues] = useState<ReactionFormValues>(editingReaction ? toFormValues(editingReaction) : EMPTY_FORM)
    const [commentDraft, setCommentDraft] = useState('')
    const [previewIndex, setPreviewIndex] = useState(0)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

    const isEditing = !!editingReaction
    const priceNumber = Number(formValues.price || 0)

    function changeField<FieldName extends keyof ReactionFormValues>(fieldName: FieldName, fieldValue: ReactionFormValues[FieldName]) {
        setFormValues((previousValues) => ({ ...previousValues, [fieldName]: fieldValue }))
    }

    function addCommentFromDraft() {
        const trimmedDraft = commentDraft.trim()
        if (!trimmedDraft || formValues.comments.length >= MAX_COMMENTS || trimmedDraft.length > MAX_COMMENT_LENGTH) return
        changeField('comments', [...formValues.comments, trimmedDraft])
        setCommentDraft('')
    }

    function handleSubmit() {
        setErrorMessage(null)
        const { id: _idIgnoredOnEdit, ...bodyWithoutId } = toRequestBody(formValues)   // شناسه هیچ‌وقت ویرایش نمی‌شود
        mutate(
            {
                entity: isEditing ? `admin/reactions/${editingReaction!.id}` : 'admin/reactions',
                method: isEditing ? 'patch' : 'post',
                data: isEditing ? bodyWithoutId : toRequestBody(formValues),
            } as any,
            {
                onSuccess: () => {
                    snackbar(isEditing ? 'واکنش به‌روزرسانی شد' : 'واکنش جدید ساخته شد', 'success')
                    onSaved()
                    onClose()
                },
                // خطای اعتبارسنجی سرور (مثلاً شناسه‌ی تکراری) داخل خود فرم نشان داده می‌شود
                onError: (error: any) => setErrorMessage(serverMessage(error, 'خطا در انجام عملیات')),
            },
        )
    }

    const previewComment = formValues.comments[previewIndex % Math.max(1, formValues.comments.length)]

    return (
        <>
            <DialogTitle>{isEditing ? 'ویرایش واکنش' : 'واکنش جدید'}</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ pt: 1 }}>
                    {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

                    <TextField
                        label="ایموجی" value={formValues.glyph} onChange={(changeEvent) => changeField('glyph', changeEvent.target.value)}
                        helperText="ایموجی را از کیبورد paste کن"
                        inputProps={{ style: { fontSize: 32, textAlign: 'center' } }}
                    />
                    <Stack direction="row" spacing={1}>
                        <TextField label="عنوان" value={formValues.label} onChange={(changeEvent) => changeField('label', changeEvent.target.value)} sx={{ flex: 1 }} />
                        <TextField select label="دسته" value={formValues.category} onChange={(changeEvent) => changeField('category', changeEvent.target.value)} sx={{ minWidth: 120 }}>
                            {Object.entries(categories).map(([categoryKey, categoryLabel]) => <MenuItem key={categoryKey} value={categoryKey}>{categoryLabel}</MenuItem>)}
                        </TextField>
                    </Stack>

                    <Box>
                        <Typography variant="subtitle2" sx={{ mb: 1 }}>جمله‌ها ({formValues.comments.length} از {MAX_COMMENTS})</Typography>
                        <Stack direction="row" flexWrap="wrap" gap={0.5} sx={{ mb: 1 }}>
                            {formValues.comments.map((commentItem, commentIndex) => (
                                <Chip
                                    key={`${commentItem}-${commentIndex}`} label={commentItem}
                                    onDelete={() => changeField('comments', formValues.comments.filter((_otherComment, otherIndex) => otherIndex !== commentIndex))}
                                />
                            ))}
                        </Stack>
                        <TextField
                            fullWidth size="small" placeholder="جمله‌ی جدید و Enter" value={commentDraft}
                            onChange={(changeEvent) => setCommentDraft(changeEvent.target.value)}
                            onKeyDown={(keyEvent) => { if (keyEvent.key === 'Enter') { keyEvent.preventDefault(); addCommentFromDraft() } }}
                            error={commentDraft.length > MAX_COMMENT_LENGTH}
                            helperText={`${commentDraft.length} از ${MAX_COMMENT_LENGTH}`}
                        />
                    </Box>

                    <TextField
                        label="قیمت" type="number" value={formValues.price} onChange={(changeEvent) => changeField('price', changeEvent.target.value)}
                        InputProps={{ startAdornment: <InputAdornment position="start">{currency.glyph}</InputAdornment> }}
                        helperText={`۰ یعنی رایگان برای همه · واحد: ${currency.name}`}
                    />
                    {priceNumber > 0 && (
                        <Alert severity="warning">تا وقتی خرید ساخته نشده، کاربران نمی‌توانند این واکنش را بگیرند.</Alert>
                    )}

                    <Stack direction="row" spacing={2} alignItems="center">
                        <FormControlLabel control={<Switch checked={formValues.mature} onChange={(changeEvent) => changeField('mature', changeEvent.target.checked)} />} label="تند" />
                        <FormControlLabel control={<Switch checked={formValues.active} onChange={(changeEvent) => changeField('active', changeEvent.target.checked)} />} label="فعال" />
                        <TextField label="ترتیب" type="number" size="small" value={formValues.sort} onChange={(changeEvent) => changeField('sort', changeEvent.target.value)} sx={{ width: 100 }} />
                    </Stack>

                    <TextField
                        label="شناسه" value={formValues.id} onChange={(changeEvent) => changeField('id', changeEvent.target.value.toLowerCase())}
                        disabled={isEditing} helperText={isEditing ? 'شناسه بعد از ساخت تغییر نمی‌کند' : 'حروف انگلیسی کوچک، عدد و _'}
                        inputProps={{ dir: 'ltr' }}
                    />

                    {/* پیش‌نمایش زنده‌ی حباب */}
                    <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover', textAlign: 'center' }}>
                        <Typography variant="caption" color="text.secondary">پیش‌نمایش</Typography>
                        <Typography sx={{ fontSize: 40 }}>{formValues.glyph || '🙂'}</Typography>
                        <Typography variant="body2">{previewComment ? `«${previewComment}»` : 'هنوز جمله‌ای نیست'}</Typography>
                        <Button size="small" onClick={() => setPreviewIndex((previousIndex) => previousIndex + 1)} disabled={formValues.comments.length < 2}>جمله‌ی دیگر</Button>
                    </Box>
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>انصراف</Button>
                <Button variant="contained" onClick={handleSubmit} disabled={isSubmitting}>{isEditing ? 'ذخیره' : 'ساخت'}</Button>
            </DialogActions>
        </>
    )
}