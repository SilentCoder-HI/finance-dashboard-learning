import { Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material';

export function Day13LearningPage() {
  return (
    <Box className="overflow-auto h-full" sx={{ mx: 'auto', py: { xs: 2, md: 4 } }}>
      <Stack direction="row" spacing={1} sx={{ mb: 1, alignItems: 'center' }}>
        <Chip label="Day 13" color="primary" />
        <Typography variant="overline" color="text.secondary">
          Learning journey
        </Typography>
      </Stack>

      <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
        Cross-tab authentication and secure session refresh
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 760 }}>
        Day 13 expanded the login system from a single browser tab into a shared authentication lifecycle. It added cross-tab login and logout events, session restoration through server APIs, refresh-token storage, invoice mutation endpoints, and a React error boundary.
      </Typography>

      <Stack spacing={2}>
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              What I built
            </Typography>
            <Typography color="text.secondary">
              Added a BroadcastChannel for cross-tab authentication, a server-controlled /auth/me and /auth/refresh flow, persistent refresh sessions in MongoDB, refresh and logout cookie handling, invoice status/payment/update/delete operations, auth restoration in Redux, route protection, and a native React ErrorBoundary.
            </Typography>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Cross-tab authentication
            </Typography>
            <Stack spacing={1}>
              <Typography color="text.secondary"><strong>Channel:</strong> authChannel.ts creates a BroadcastChannel named auth and sends only event names: LOGIN, LOGOUT, or SESSION_EXPIRED.</Typography>
              <Typography color="text.secondary"><strong>Login:</strong> login.tsx broadcasts LOGIN after a successful server login.</Typography>
              <Typography color="text.secondary"><strong>Logout:</strong> sidenav.tsx clears the server session, clears Redux, broadcasts LOGOUT, and navigates to /login.</Typography>
              <Typography color="text.secondary"><strong>Other tabs:</strong> AuthEventListener receives the event. Logout or session expiry clears Redux and redirects; login calls /auth/me instead of trusting data sent through the channel.</Typography>
              <Typography color="text.secondary"><strong>Safety:</strong> the channel never sends passwords, access tokens, refresh tokens, or personal profile data.</Typography>
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Session restoration and refresh tokens
            </Typography>
            <Stack spacing={1}>
              <Typography color="text.secondary"><strong>App startup:</strong> App.tsx calls /auth/me. If the access session fails, it calls /auth/refresh and then calls /auth/me again.</Typography>
              <Typography color="text.secondary"><strong>Protected routes:</strong> ProtectedRoute waits until auth restoration finishes, then redirects unauthenticated users to /login.</Typography>
              <Typography color="text.secondary"><strong>Cookies:</strong> the server stores short-lived access JWT and longer-lived refresh-token cookies with httpOnly protection.</Typography>
              <Typography color="text.secondary"><strong>Refresh sessions:</strong> RefreshSession documents store a hashed refresh token, session family, expiry, replacement hash, and revocation state.</Typography>
              <Typography color="text.secondary"><strong>Rotation:</strong> /auth/refresh atomically revokes the used session and creates the next refresh session with a new token.</Typography>
              <Typography color="text.secondary"><strong>Reuse protection:</strong> a revoked or replayed refresh token can trigger revocation of the remaining sessions in its family.</Typography>
              <Typography color="text.secondary"><strong>Logout:</strong> /auth/logout revokes the matching refresh session and clears both authentication cookies.</Typography>
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Invoice status, payment, update, and delete
            </Typography>
            <Stack spacing={1}>
              <Typography color="text.secondary"><strong>Status:</strong> PUT /api/invoices/:id/status updates the invoice status.</Typography>
              <Typography color="text.secondary"><strong>Payment:</strong> PUT /api/invoices/:id/payment updates the paid amount.</Typography>
              <Typography color="text.secondary"><strong>Details:</strong> PUT /api/invoices/:id/update updates invoice fields sent by the edit flow.</Typography>
              <Typography color="text.secondary"><strong>Delete:</strong> DELETE /api/invoices/:id removes an invoice and returns 404 when the invoice no longer exists.</Typography>
              <Typography color="text.secondary"><strong>Frontend helper:</strong> handleInvoice chooses one operation based on status, payment, details, or delete change detection.</Typography>
              <Typography color="text.secondary"><strong>Modal:</strong> ManageInvociesModal validates amount, payment, dates, status, and due-date rules before saving.</Typography>
              <Typography color="text.secondary"><strong>Minor units:</strong> major currency values are converted to integer minor units before requests and displayed back in currency format.</Typography>
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              React error boundary
            </Typography>
            <Stack spacing={1}>
              <Typography color="text.secondary"><strong>Native boundary:</strong> ErrorBoundary uses getDerivedStateFromError, componentDidCatch, and a reset action without an extra package.</Typography>
              <Typography color="text.secondary"><strong>Placement:</strong> the component wraps the provider and application tree in main.tsx.</Typography>
              <Typography color="text.secondary"><strong>Fallback:</strong> unexpected render failures show a retry screen instead of a blank page.</Typography>
              <Typography color="text.secondary"><strong>Scope:</strong> a React boundary catches render and lifecycle errors, not event-handler or promise failures.</Typography>
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Problems found and fixed
            </Typography>
            <Stack spacing={1}>
              <Typography color="text.secondary"><strong>Conditional hook:</strong> removed useAppNavigate calls from the dashboard layout because hooks cannot be called inside conditions.</Typography>
              <Typography color="text.secondary"><strong>Redirect ownership:</strong> ProtectedRoute now owns the unauthenticated redirect instead of duplicate layout logic.</Typography>
              <Typography color="text.secondary"><strong>Default export mismatch:</strong> fixed the useAppNavigate import/export mismatch found during module loading.</Typography>
              <Typography color="text.secondary"><strong>Session response:</strong> /auth/me supplies the safe Redux profile, while the BroadcastChannel sends only event types.</Typography>
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Key takeaways
            </Typography>
            <Stack spacing={1}>
              <Typography color="text.secondary">Authentication state should be restored from the server, not reconstructed from another tab.</Typography>
              <Typography color="text.secondary">An access token may expire while the refresh session remains valid, so startup should try /auth/me and then /auth/refresh.</Typography>
              <Typography color="text.secondary">Refresh tokens should be stored only as hashes and rotated on every successful refresh.</Typography>
              <Typography color="text.secondary">BroadcastChannel coordinates UI state, but cookies and MongoDB sessions remain the real security source.</Typography>
              <Typography color="text.secondary">Frontend change detection keeps API calls specific; invoice status, payment, details, and deletion are separate operations.</Typography>
              <Typography color="text.secondary">Error boundaries improve render failures, but async errors still need explicit try/catch handling.</Typography>
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Next learning goal
            </Typography>
            <Typography color="text.secondary">
              Wire refreshSessionOnce across every authenticated request, add full cross-tab SESSION_EXPIRED handling, enforce invoice permissions on every backend mutation route, and add try/catch error reporting to all async invoice operations.
            </Typography>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}
