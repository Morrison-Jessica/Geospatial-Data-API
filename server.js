// server.js - main app
require('dotenv').config();
const express = require('express');
const rateLimit = require('express-rate-limit');  // prevents overusing 3rd party APIs

