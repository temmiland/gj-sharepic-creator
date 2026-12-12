################################################################################
# gj-sharepic-creator
# Copyright (c) 2025-2026 temmiland
#
# Licensed under the Affero General Public License (AGPL) Version 3.0;
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at:
#     - https://gjsharepics.temmi.land/license
################################################################################
# Bun 1.4.5 includes the fix for CVE-2026-111497 (Node2Shell).
FROM oven/bun:1.4.5-alpine AS builder

LABEL MAINTAINER="Temmi Pietsch <welcome@temmi.land>"

ENV VITE_SUPABASE_URL=https://yoisyvglqzytlxjnlnrs.supabase.co
ENV VITE_SUPABASE_ANON_KEY=sb_publishable_N1aEbAB-KYqWvvxib8cj4A_gX87nPUB

COPY . /app

WORKDIR /app

RUN apk upgrade --no-cache && apk add --no-cache git

RUN bun --version && \
	bun install --frozen-lockfile && \
	bun run build

FROM nginx:stable-alpine

LABEL maintainer="Temmi Pietsch <welcome@temmi.land>"

RUN apk upgrade --no-cache

COPY --from=builder /app/dist/ /usr/share/nginx/html/

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

CMD ["nginx", "-g", "daemon off;"]

EXPOSE 95
