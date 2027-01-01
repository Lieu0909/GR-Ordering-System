FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/package.json
COPY apps/services/package.json ./apps/services/package.json
COPY apps/dashboards/company-dashboard/package.json ./apps/dashboards/company-dashboard/package.json
COPY apps/dashboards/admin-dashboard/package.json ./apps/dashboards/admin-dashboard/package.json
RUN npm ci --omit=dev --workspace=@gr/services

COPY packages/shared ./packages/shared
COPY apps/services ./apps/services

WORKDIR /app/apps/services
# Runtime loads named SQL from these folders; fail the image build if they are missing.
RUN test -f items-service/src/queries/list_categories.sql \
 && test -f items-service/src/queries/insert_order.sql \
 && test -f items-service/src/queries/get_app_settings.sql \
 && test -f report-service/src/queries/get_all_order_report.sql \
 && test -f auth-service/src/queries/select_user_by_username.sql \
 && test -f auth-service/src/queries/insert_company.sql \
 && test -f utils-services/src/db/migrations/008_company_auth.sql \
 && test -f utils-services/src/db/migrations/009_employee_is_demo.sql \
 && test -f utils-services/src/db/migrations/010_enquiries.sql \
 && test -f utils-services/src/db/migrations/011_uuid_primary_keys.sql \
 && test -f utils-services/src/db/migrations/012_platform_admin_console.sql \
 && test -f auth-service/src/queries/mark_inactive_companies.sql \
 && test -f auth-service/src/queries/update_company_logo.sql \
 && test -f utils-services/src/image.js \
 && test -f ../../packages/shared/imageLimits.js \
 && test -f enquiry-service/src/queries/insert_enquiry.sql \
 && test -f utils-services/src/db/queries/insert_audit_log.sql \
 && test -f utils-services/src/db/migrations/001_init.sql

ENV NODE_ENV=production
ENV PORT=8002
EXPOSE 8002

CMD ["node", "main.js"]
