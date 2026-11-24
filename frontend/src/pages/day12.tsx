import { Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material';

export function Day12LearningPage() {
  return (
    <Box className="overflow-auto h-full" sx={{ mx: 'auto', py: { xs: 2, md: 4 } }}>
      <Stack direction="row" spacing={1} sx={{ mb: 1, alignItems: 'center' }}>
        <Chip label="Day 12" color="primary" />
        <Typography variant="overline" color="text.secondary">
          Learning journey
        </Typography>
      </Stack>

      <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
        Invoice backend integration and frontend cleanup
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 760 }}>
        Day 12 connected the Invoices page to the real backend, removed all remaining dummy data from the frontend, and aligned the invoice edit flow with the change-detection pattern used for users.
      </Typography>

      <Stack spacing={2}>
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              What I built
            </Typography>
            <Typography color="text.secondary">
              Added a backend invoices route with paginated company-scoped results, wired the frontend Invoices page to fetch from it, fixed a broken Vite import alias, replaced the tdesign modal with a Tailwind modal, removed every dummy JSON file and its consumers, and updated OverviewPage to show real backend counts.
            </Typography>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Backend
            </Typography>
            <Stack spacing={1}>
              <Typography color="text.secondary"><strong>Route:</strong> GET /api/invoices returns company-scoped invoices with pagination, total count, and revenue stats.</Typography>
              <Typography color="text.secondary"><strong>Auth:</strong> route is protected by verifyJwt and scopes by companyId from the token.</Typography>
              <Typography color="text.secondary"><strong>Model:</strong> Invoice schema uses minor units for money and indexed by company and issue date.</Typography>
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Frontend
            </Typography>
            <Stack spacing={1}>
              <Typography color="text.secondary"><strong>Import fix:</strong> changed @/components alias to the configured @Components alias so the page loads.</Typography>
              <Typography color="text.secondary"><strong>Data:</strong> fetchCompanyInvoices reads the Invoice array from the backend response.</Typography>
              <Typography color="text.secondary"><strong>Modal:</strong> removed tdesign-react and rebuilt with Tailwind to match ManageUserModal.</Typography>
              <Typography color="text.secondary"><strong>Change detection:</strong> getChangeType decides whether to send status, payment, or full update.</Typography>
              <Typography color="text.secondary"><strong>Cleanup:</strong> deleted all dummy JSON and data helper files; OverviewPage now uses backend counts.</Typography>
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Key takeaways
            </Typography>
            <Stack spacing={1}>
              <Typography color="text.secondary">A single unresolved import can break an entire page module before any data is fetched.</Typography>
              <Typography color="text.secondary">Keep API helpers consistent across features so switch-based actions stay predictable.</Typography>
              <Typography color="text.secondary">Remove dummy data as soon as real endpoints exist to avoid masking backend issues.</Typography>
              <Typography color="text.secondary">Frontend action names should match backend capabilities, not assume endpoints that do not exist.</Typography>
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Next learning goal
            </Typography>
            <Typography color="text.secondary">
              Add PUT and DELETE endpoints for invoices, refresh permissions without re-login, and continue replacing static pages with backend-driven data.
            </Typography>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}