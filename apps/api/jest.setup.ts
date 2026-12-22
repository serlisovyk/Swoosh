import 'reflect-metadata'

Object.assign(process.env, {
  NODE_ENV: 'test',
  PORT: '4100',
  WEB_URL: 'http://localhost:3100',
  ADMIN_URL: 'http://localhost:5200',
})
