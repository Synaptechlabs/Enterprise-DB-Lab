![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![Postgres](https://img.shields.io/badge/postgres-%23316192.svg?style=for-the-badge&logo=postgresql&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-%234ea94b.svg?style=for-the-badge&logo=mongodb&logoColor=white)
![Prometheus](https://img.shields.io/badge/Prometheus-E6522C?style=for-the-badge&logo=Prometheus&logoColor=white)
![Grafana](https://img.shields.io/badge/grafana-%23F46800.svg?style=for-the-badge&logo=grafana&logoColor=white)

# Enterprise Database Laboratory

> A comprehensive Docker-based simulation of enterprise database architecture patterns, designed for learning high availability, monitoring, and scaling strategies used in production environments.

**Perfect for:** DevOps engineers, database administrators, software architects, and developers transitioning to enterprise-scale systems.

# Enterprise Database Lab

A Docker-based simulation of enterprise database architecture for learning scaling, monitoring, and failover patterns.

## Architecture Overview

```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   PostgreSQL    │  │     MongoDB     │  │   MySQL/MariaDB │
│   Port: 55432   │  │   Port: 27017   │  │   Port: 3306    │
│   + PgBouncer    │  │                 │  │                 │
│   Port: 6432    │  │                 │  │                 │
└─────────────────┘  └─────────────────┘  └─────────────────┘
         │                     │                     │
         └─────────────────────┼─────────────────────┘
                               │
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   Prometheus    │  │     Grafana     │  │     SQLite      │
│   Port: 9090    │  │   Port: 3000    │  │   (File-based)  │
│   + Exporters   │  │                 │  │                 │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

## Services Included

### Databases
- **PostgreSQL 16** - Primary ACID-compliant database
  - Connection pooling via PgBouncer
  - Health checks and monitoring
- **MongoDB 7** - Document database with authentication
- **MySQL/MariaDB 11** - Legacy SQL database
- **SQLite** - Lightweight file-based database

### Monitoring Stack
- **Prometheus** - Metrics collection and storage
- **Grafana** - Visualization dashboards
- **Database Exporters** - PostgreSQL, MongoDB exporters (MySQL exporter disabled due to config issues)

### Connection Pooling
- **PgBouncer** - PostgreSQL connection pooling

## Quick Start

### 1. Start the Lab
```bash
# Start all services
docker compose up -d

# Check status
docker compose ps

# View logs
docker compose logs [service-name]
```

### 2. Access Services

| Service | URL/Connection | Credentials |
|---------|----------------|-------------|
| PostgreSQL | `localhost:55432` | admin/secret |
| PgBouncer | `localhost:6432` | admin/secret |
| MongoDB | `localhost:27017` | admin/secret |
| MySQL | `localhost:3306` | user/secret |
| Prometheus | http://localhost:9090 | - |
| Grafana | http://localhost:3000 | admin/scott |

### 3. Test Database Connections

**PostgreSQL:**
```bash
# Direct connection
psql -h localhost -p 55432 -U admin -d appdb

# Via PgBouncer
psql -h localhost -p 6432 -U admin -d appdb

# From container
docker compose exec postgres psql -U admin -d appdb
```

**MongoDB:**
```bash
# From host (if mongo client installed)
mongosh mongodb://admin:secret@localhost:27017

# From container
docker compose exec mongodb mongosh -u admin -p secret
```

**MySQL:**
```bash
# From host
mysql -h localhost -P 3306 -u user -psecret legacydb

# From container
docker compose exec mysql mariadb -u user -psecret legacydb
```

**SQLite:**
```bash
# Access SQLite container
docker compose exec sqlite_app sqlite3 /root/sqlite/test.db
```

## Database Users and Permissions

### PostgreSQL
- **admin/secret** - Superuser for main database
- **exporter/exporter_password** - Monitoring user (created via init script)

### MongoDB
- **admin/secret** - Root user with full access

### MySQL
- **root/secret** - Root user
- **user/secret** - Application user for `legacydb` database
- **exporter/exporter_password** - Monitoring user (created via init script)

## Persistent Data

All database data persists across container restarts via Docker volumes:
- `pgdata` - PostgreSQL data
- `mongodata` - MongoDB data  
- `mysqldata` - MySQL data
- `grafana-storage` - Grafana dashboards and settings
- `prometheus-data` - Prometheus metrics history

### Test Data Persistence
```bash
# Add test data
docker compose exec postgres psql -U admin -d appdb -c "CREATE TABLE test (id SERIAL, data TEXT); INSERT INTO test (data) VALUES ('persistent data');"

# Restart everything
docker compose down && docker compose up -d

# Verify data survived
docker compose exec postgres psql -U admin -d appdb -c "SELECT * FROM test;"
```

## Monitoring and Observability

### Prometheus Targets
- **PostgreSQL Exporter** - `postgres-exporter:9187`
- **MongoDB Exporter** - `mongo-exporter:9216`
- **Prometheus Self** - `localhost:9090`

### Grafana Setup
1. Access Grafana at http://localhost:3000
2. Login with admin/scott
3. Add Prometheus datasource: `http://prometheus:9090`
4. Import dashboards or create custom ones

**Pre-configured (if provisioning is set up):**
- PostgreSQL dashboard (ID: 9628)
- MongoDB dashboard (ID: 2583)

## Development Usage

### Connection Strings for Applications

**PostgreSQL:**
```
# Direct connection
postgresql://admin:secret@localhost:55432/appdb

# Via connection pool
postgresql://admin:secret@localhost:6432/appdb

# From within Docker network
postgresql://admin:secret@postgres:5432/appdb
```

**MongoDB:**
```
# From host
mongodb://admin:secret@localhost:27017

# From within Docker network  
mongodb://admin:secret@mongodb:27017
```

**MySQL:**
```
# From host
mysql://user:secret@localhost:3306/legacydb

# From within Docker network
mysql://user:secret@mysql:3306/legacydb
```

## Common Operations

### Start/Stop Services
```bash
# Stop all
docker compose down

# Start specific service
docker compose up -d postgres

# Restart service
docker compose restart grafana

# View service logs
docker compose logs -f prometheus
```

### Database Operations
```bash
# Backup PostgreSQL
docker compose exec postgres pg_dump -U admin appdb > backup.sql

# Restore PostgreSQL
cat backup.sql | docker compose exec -T postgres psql -U admin appdb

# MongoDB backup
docker compose exec mongodb mongodump --username admin --password secret --authenticationDatabase admin

# MySQL backup
docker compose exec mysql mysqldump -u user -psecret legacydb > mysql_backup.sql
```

### Monitoring Commands
```bash
# Check Prometheus targets
curl http://localhost:9090/api/v1/targets

# Test database exporter
curl http://localhost:9187/metrics  # PostgreSQL
curl http://localhost:9216/metrics  # MongoDB

# View Prometheus config
docker compose exec prometheus cat /etc/prometheus/prometheus.yml
```

## Troubleshooting

### Common Issues

**Port conflicts:**
```bash
# Check what's using ports
sudo netstat -tlnp | grep :5432
sudo lsof -i :3306
```

**Container won't start:**
```bash
# Check logs
docker compose logs [service-name]

# Check resource usage
docker stats

# Remove and recreate
docker compose down
docker compose up -d
```

**Database connection refused:**
```bash
# Check if container is running
docker compose ps

# Check health status
docker compose exec postgres pg_isready -U admin

# Test network connectivity
docker compose exec prometheus wget -O- http://postgres:5432
```

**Volume permissions:**
```bash
# Fix volume permissions if needed
sudo chown -R $USER:$USER ./data/
```

## Extending the Lab

### Add Redis Cache
```yaml
redis:
  image: redis:7-alpine
  ports:
    - "6379:6379"
  networks:
    - monitoring
```

### Add Message Queue
```yaml
rabbitmq:
  image: rabbitmq:3-management
  ports:
    - "5672:5672"
    - "15672:15672"
```

### Add Load Balancer
```yaml
nginx:
  image: nginx:alpine
  volumes:
    - ./nginx.conf:/etc/nginx/nginx.conf
  ports:
    - "80:80"
```

## Next Steps for Enterprise Patterns

1. **Database Replication** - Set up master/slave configurations
2. **Load Balancing** - Add HAProxy or Nginx for database load balancing  
3. **High Availability** - Implement automatic failover
4. **Backup Strategies** - Automated backup and recovery procedures
5. **Security Hardening** - SSL/TLS, network segmentation, secrets management
6. **Performance Testing** - Load testing and optimization
7. **Multi-environment** - Dev/staging/prod configurations

## File Structure
```
enterprise-db-lab/
├── docker-compose.yaml       # Main orchestration file
├── prometheus.yaml           # Prometheus configuration
├── mysql-init.sql           # MySQL initialization script
├── init-mongo.js           # MongoDB initialization script  
├── my.cnf                  # MySQL configuration (if needed)
├── grafana/                # Grafana provisioning (optional)
│   └── provisioning/
├── sqlite/                 # SQLite data directory
└── README.md              # This file
```

## Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [MongoDB Manual](https://docs.mongodb.com/)
- [MySQL Reference](https://dev.mysql.com/doc/)
- [Prometheus Documentation](https://prometheus.io/docs/)
- [Grafana Documentation](https://grafana.com/docs/)
- [Docker Compose Reference](https://docs.docker.com/compose/)

---

**Built for learning enterprise database patterns, monitoring, and high availability concepts.**