FROM eclipse-temurin:17-jre-alpine
COPY target/registry-service-1.0.0.jar app.jar
EXPOSE 8761
ENTRYPOINT ["java","-jar","/app.jar"]
