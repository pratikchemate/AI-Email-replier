import {
  Box,
  Button,
  CircularProgress,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import axios from "axios";
import React, { useState } from "react";

const App = () => {
  const [emailContent, setEmailContent] = useState("");
  const [tone, setTone] = useState("");
  const [generatedReply, setGeneratedReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.post(
        "http://localhost:8080/api/email/generate",
        { emailContent, tone }
      );
      setGeneratedReply(
        typeof response.data === "string"
          ? response.data
          : JSON.stringify(response.data)
      );
    } catch (error) {
      setError("Failed to generate email. Please try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container
      maxWidth="md"
      sx={{ py: 5 }}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 5,
      }}
    >
      <Typography variant="h3" component="h1" gutterBottom>
        AI Email Reply Generator using Gemini
      </Typography>

      <Box
        sx={{
          mx: 3,
          display: "flex",
          flexDirection: "column",
          gap: 2,
          width: "100%",
        }}
      >
        <TextField
          fullWidth
          multiline
          rows={6}
          variant="outlined"
          value={emailContent || ""}
          label="Original email content"
          onChange={(e) => {
            setEmailContent(e.target.value);
          }}
        />

        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Tone (Optional)</InputLabel>
          <Select
            value={tone || ""}
            label="Tone (Optional)"
            onChange={(e) => {
              setTone(e.target.value);
            }}
          >
            <MenuItem value="none">None</MenuItem>
            <MenuItem value="professional">Professional</MenuItem>
            <MenuItem value="friendly">Friendly</MenuItem>
            <MenuItem value="sarcastic">Sarcastic</MenuItem>
          </Select>
        </FormControl>

        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={!emailContent || loading}
          sx={{ minWidth: 200, alignSelf: "flex-start" }}
        >
          {loading ? <CircularProgress size={24} /> : "Generate reply"}
        </Button>
      </Box>
      {error && (
        <Box sx={{ width: "100%", mx: 3 }}>
          <Typography color="error" sx={{ mb: 2 }}>
            {error}
          </Typography>
        </Box>
      )}

      {generatedReply && (
        <Box sx={{ width: "100%", mx: 3 }}>
          <Typography variant="h6" gutterBottom>
            Generated reply:
          </Typography>
          <TextField
            value={generatedReply || ""}
            variant="outlined"
            fullWidth
            multiline
            rows={7}
            inputProps={{ readOnly: true }}
          />
          <Button
            variant="outlined"
            sx={{ mt: 2 }}
            onClick={() => navigator.clipboard.writeText(generatedReply)}
          >
            Copy to clipboard
          </Button>
        </Box>
      )}
    </Container>
  );
};

export default App;
