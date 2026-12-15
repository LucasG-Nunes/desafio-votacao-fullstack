# ---------- Stage 1: build ----------
FROM eclipse-temurin:21-jdk-alpine AS builder

WORKDIR /app

# Arquivos do Gradle primeiro: esta camada só é refeita quando as dependências mudam
COPY gradlew build.gradle settings.gradle ./
COPY gradle/ gradle/
RUN chmod +x gradlew

# "gradlew dependencies" só resolve metadados e não baixa todos os JARs.
# Um bootJar com classe stub baixa tudo o que o build real usa e mantém em cache.
RUN mkdir -p src/main/java \
    && echo 'class Stub { public static void main(String[] args) {} }' > src/main/java/Stub.java \
    && ./gradlew bootJar -x test --no-daemon \
    && rm -rf src build

COPY src/ src/
RUN ./gradlew bootJar -x test --no-daemon

# ---------- Stage 2: runtime ----------
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

RUN addgroup -S appuser && adduser -S -G appuser appuser

COPY --from=builder /app/build/libs/*.jar app.jar

USER appuser

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
