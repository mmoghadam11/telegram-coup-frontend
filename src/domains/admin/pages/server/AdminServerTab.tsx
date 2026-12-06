import { ReactNode } from "react";
import { Alert, Box, Button, LinearProgress, Stack } from "@mui/material";
import RefreshRounded from "@mui/icons-material/RefreshRounded";
import { useAdminGet } from "../../api/adminApi";
import { CloudflareBlock, MonitorServerResponse } from "../../api/adminMonitorTypes";
import { formatNumberFa, KpiCard, SectionTitle } from "../../widgets/adminWidgets";

// بخش‌های Cloudflare جدا لود می‌شوند؛ خطای یکی بقیه را خراب نمی‌کند
function CloudflareSection<DataType>({ title, block, render }: { title: string; block?: CloudflareBlock<DataType>; render: (data: DataType) => ReactNode }) {
  return (
    <Box>
      <SectionTitle>{title}</SectionTitle>
      {!block ? null : !block.ok || !block.data ? (
        <Alert severity="warning" sx={{ direction: "ltr", textAlign: "left", wordBreak: "break-word" }}>{block.error ?? "داده‌ای نیامد"}</Alert>
      ) : (
        <Box sx={{ display: "grid", gap: 1.25, gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(3, 1fr)" } }}>{render(block.data)}</Box>
      )}
    </Box>
  );
}

const formatBytes = (bytes: number | null) => (bytes == null ? "—" : `${formatNumberFa(bytes / (1024 * 1024), 2)} MB`);

export default function AdminServerTab() {
  const { data, status, refetch, isFetching } = useAdminGet<MonitorServerResponse>("admin/monitor/server", { refetchIntervalMs: 60_000 });

  if (status === "loading") return <LinearProgress />;
  if (status === "error" || !data) return <Alert severity="error" action={<Button onClick={() => refetch()}>تلاش دوباره</Button>}>بارگذاری وضعیت سرور ناموفق بود</Alert>;

  const cloudflare = data.cloudflare;
  const errorRate = (requests: number, errors: number) => (requests > 0 ? `${formatNumberFa((errors / requests) * 100, 2)}٪` : "—");

  return (
    <Box>
      <Stack direction="row" justifyContent="flex-end">
        <Button size="small" startIcon={<RefreshRounded />} onClick={() => refetch()} disabled={isFetching}>تازه‌سازی</Button>
      </Stack>

      <SectionTitle>دیتابیس (D1)</SectionTitle>
      {data.d1Error && <Alert severity="error" sx={{ mb: 1 }}>{data.d1Error}</Alert>}
      <Box sx={{ display: "grid", gap: 1.25, gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(3, 1fr)" } }}>
        <KpiCard label="تأخیر پینگ" value={data.d1PingMs == null ? "—" : `${formatNumberFa(data.d1PingMs)} ms`} tone={data.d1PingMs != null && data.d1PingMs > 300 ? "warning" : "success"} hint="یک SELECT ساده" />
        {Object.entries(data.tableCounts).map(([tableName, rowCount]) => (
          <KpiCard key={tableName} label={tableName} value={formatNumberFa(rowCount)} tone="info" hint="ردیف" />
        ))}
      </Box>

      {!cloudflare.configured ? (
        <Alert severity="info" sx={{ mt: 2 }}>
          آمار Cloudflare فعال نیست. برای فعال شدن، secret به نام CF_API_TOKEN و متغیرهای CF_ACCOUNT_ID و CF_SCRIPT_NAME را روی Worker تنظیم کن.
        </Alert>
      ) : (
        <>
          <CloudflareSection title="Worker (۲۴ ساعت گذشته)" block={cloudflare.workers} render={(workerData) => (
            <>
              <KpiCard label="درخواست‌ها" value={formatNumberFa(workerData.requests)} tone="primary" />
              <KpiCard label="خطاها" value={formatNumberFa(workerData.errors)} tone={workerData.errors > 0 ? "error" : "success"} hint={`نرخ ${errorRate(workerData.requests, workerData.errors)}`} />
              <KpiCard label="Subrequest" value={formatNumberFa(workerData.subrequests)} tone="info" />
              <KpiCard label="CPU p50" value={workerData.cpuP50 == null ? "—" : formatNumberFa(workerData.cpuP50, 1)} tone="secondary" hint="واحد خام Cloudflare" />
              <KpiCard label="CPU p99" value={workerData.cpuP99 == null ? "—" : formatNumberFa(workerData.cpuP99, 1)} tone="warning" hint="واحد خام Cloudflare" />
            </>
          )} />
          <CloudflareSection title="D1 (امروز و دیروز)" block={cloudflare.d1} render={(d1Data) => (
            <>
              <KpiCard label="کوئری خواندن" value={formatNumberFa(d1Data.readQueries)} tone="info" />
              <KpiCard label="کوئری نوشتن" value={formatNumberFa(d1Data.writeQueries)} tone="warning" />
              <KpiCard label="تأخیر p90" value={d1Data.queryTimeP90Ms == null ? "—" : `${formatNumberFa(d1Data.queryTimeP90Ms, 1)} ms`} tone="secondary" />
            </>
          )} />
          <CloudflareSection title="Durable Objects (حدود ۲ روز اخیر)" block={cloudflare.durableObjects} render={(doData) => (
            <>
              <KpiCard label="درخواست‌ها" value={formatNumberFa(doData.requests)} tone="primary" />
              <KpiCard label="CPU time" value={formatNumberFa(doData.cpuTime)} tone="secondary" hint="واحد خام Cloudflare" />
              <KpiCard label="حجم ذخیره‌شده" value={formatBytes(doData.storedBytes)} tone="info" />
            </>
          )} />
        </>
      )}
    </Box>
  );
}