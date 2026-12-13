import React, { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import { useSnackbar } from "notistack";
import { appVersion, releaseNotes } from "@/contants/versions";

const footerButtonSx = {
  p: 0,
  m: 0,
  border: 0,
  background: "none",
  color: "inherit",
  font: "inherit",
  cursor: "pointer",
  "&:hover": {
    color: "text.primary",
  },
} as const;

interface AppFooterProps {
  network: "mainnet" | "testnet";
}

const AppFooter: React.FC<AppFooterProps> = ({ network }) => {
  const { enqueueSnackbar } = useSnackbar();
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const commit = __APP_COMMIT__;
  const networkLabel = network === "mainnet" ? "Voi mainnet" : "Voi testnet";

  const copyCommit = async () => {
    try {
      await navigator.clipboard.writeText(commit);
      enqueueSnackbar("Copied commit", { variant: "success" });
    } catch {
      enqueueSnackbar("Could not copy commit", { variant: "error" });
    }
  };

  const sendFeedback = () => {
    const message = feedback.trim();
    if (!message) return;

    const body = `${message}\n\n---\n${networkLabel} · ${appVersion} · ${commit}`;
    const url = `https://github.com/NautilusOSS/envoi-interface/issues/new?title=${encodeURIComponent(
      "Feedback"
    )}&body=${encodeURIComponent(body)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setFeedback("");
    setFeedbackOpen(false);
  };

  return (
    <>
      <Box
        component="footer"
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          px: 2,
          pt: 1.5,
          pb: 2,
          flexShrink: 0,
        }}
      >
        <Typography
          component="p"
          sx={{
            m: 0,
            color: "text.secondary",
            fontSize: "0.75rem",
            fontWeight: 400,
            lineHeight: 1.6,
          }}
        >
          {networkLabel}
          <Box
            component="span"
            sx={{ display: { xs: "none", sm: "inline" } }}
          >
            {" · "}
            Transactions are signed in your wallet.
          </Box>
          {" · "}
          <Box component="button" type="button" onClick={() => setWhatsNewOpen(true)} sx={footerButtonSx}>
            What's new
          </Box>
          <Box component="span" sx={{ fontVariantNumeric: "tabular-nums" }}>
            {" · "}
            {appVersion}
            {" · "}
          </Box>
          <Box
            component="button"
            type="button"
            aria-label="Copy commit"
            onClick={copyCommit}
            sx={{ ...footerButtonSx, fontVariantNumeric: "tabular-nums" }}
          >
            {commit}
          </Box>
        </Typography>

        <Button
          onClick={() => setFeedbackOpen(true)}
          startIcon={<ChatBubbleOutlineIcon sx={{ fontSize: "14px !important" }} />}
          sx={{
            ml: "auto",
            minWidth: 0,
            px: 1,
            color: "text.secondary",
            fontSize: "0.75rem",
            fontWeight: 600,
            textTransform: "none",
            "&:hover": {
              color: "text.primary",
              backgroundColor: "transparent",
            },
          }}
        >
          Feedback
        </Button>
      </Box>

      <Dialog
        open={whatsNewOpen}
        onClose={() => setWhatsNewOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ pr: 6 }}>
          What's new
          <IconButton
            aria-label="Close"
            onClick={() => setWhatsNewOpen(false)}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            {appVersion}
          </Typography>
          <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
            {releaseNotes.map((note) => (
              <Typography component="li" variant="body2" key={note} sx={{ mb: 1 }}>
                {note}
              </Typography>
            ))}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            variant="contained"
            onClick={() => setWhatsNewOpen(false)}
            sx={{ borderRadius: "999px", textTransform: "none" }}
          >
            Got it
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ pr: 6 }}>
          Send feedback
          <IconButton
            aria-label="Close"
            onClick={() => setFeedbackOpen(false)}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Bugs, ideas, or anything that felt off.
          </Typography>
          <TextField
            value={feedback}
            onChange={(event) => setFeedback(event.target.value)}
            placeholder="Bugs, ideas, or anything that felt off."
            multiline
            minRows={4}
            fullWidth
            required
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            variant="contained"
            disabled={!feedback.trim()}
            onClick={sendFeedback}
            sx={{ borderRadius: "999px", textTransform: "none" }}
          >
            Send
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AppFooter;
