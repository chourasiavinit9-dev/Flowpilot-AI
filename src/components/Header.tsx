import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Avatar,
  Chip,
  Button,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Cpu, ShieldCheck, LogOut, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Header: React.FC = () => {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'rgba(11, 15, 25, 0.85)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(55, 65, 81, 0.5)' }}>
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        {/* Brand Logo & Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #6366F1 0%, #06B6D4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 16px rgba(99, 102, 241, 0.5)',
            }}
          >
            <Cpu color="#FFFFFF" size={22} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, background: 'linear-gradient(90deg, #FFFFFF 0%, #CBD5E1 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1.1 }}>
              FLOWPILOT
            </Typography>
            <Typography variant="caption" sx={{ color: '#06B6D4', fontWeight: 700, letterSpacing: '0.08em', fontSize: '0.65rem' }}>
              AUTONOMOUS DIGITAL WORKER v4.0
            </Typography>
          </Box>
        </Box>

        {/* Action Controls & User Identity */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<Sparkles size={16} />}
            onClick={() => navigate('/workflows/new')}
            sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
          >
            New AI Workflow
          </Button>

          <Tooltip title="Firebase App Check & Bounded Security Guardrails Active">
            <Chip
              icon={<ShieldCheck size={14} color="#10B981" />}
              label="Security Active"
              variant="outlined"
              color="success"
              size="small"
              sx={{ fontWeight: 600, display: { xs: 'none', md: 'inline-flex' } }}
            />
          </Tooltip>

          {profile && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pl: 1, borderLeft: '1px solid rgba(55, 65, 81, 0.6)' }}>
              <Avatar src={profile.avatar} alt={profile.name} sx={{ width: 34, height: 34, border: '2px solid #6366F1' }} />
              <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.1, fontSize: '0.85rem' }}>
                  {profile.name}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                  {profile.organization}
                </Typography>
              </Box>

              <Tooltip title="Sign Out">
                <IconButton size="small" onClick={logout} sx={{ color: 'text.secondary', '&:hover': { color: '#EF4444' } }}>
                  <LogOut size={18} />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};
