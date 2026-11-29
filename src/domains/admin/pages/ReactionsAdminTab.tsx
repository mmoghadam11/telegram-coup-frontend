import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
    Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
    MenuItem, Stack, Switch, TextField, Typography,
} from '@mui/material'
import { useSnackbar } from 'hooks/useSnackbar'
import { useAuth } from 'hooks/useAuth'
import { AdminReactionItem, AdminReactionsResponse } from 'domains/reactions/reactionTypes'
import ReactionFormBody from './ReactionFormBody'
import { readServerErrorMessage } from './adminServerMessage'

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
                onError: (error: any) => snackbar(readServerErrorMessage(error, 'خطا در انجام عملیات'), 'error'),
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
                onError: (error: any) => snackbar(readServerErrorMessage(error, 'خطا در انجام عملیات'), 'error'),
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