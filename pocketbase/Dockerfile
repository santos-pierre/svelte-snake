FROM alpine:3.23
ARG PB_VERSION=0.43.3
RUN apk add --no-cache ca-certificates unzip
ADD https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_amd64.zip /tmp/pb.zip
RUN unzip /tmp/pb.zip -d /pb/ && rm /tmp/pb.zip
COPY pb_migrations /pb/pb_migrations
COPY pb_hooks /pb/pb_hooks
EXPOSE 8080
# The Discord script needs the collections, so migrations run before the server starts.
CMD ["sh", "-c", "/pb/pocketbase migrate up && exec /pb/pocketbase serve --http=0.0.0.0:8080"]
